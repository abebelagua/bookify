import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AvailabilityService } from '../availability/availability.service';
import { CalendarService } from '../calendar/calendar.service';
import { NotificationService } from '../notification/notification.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { format, parse, addMinutes, isBefore, isAfter, startOfDay } from 'date-fns';
import { DateTime } from 'luxon';

@Injectable()
export class BookingService {
  constructor(
    private prisma: PrismaService,
    private availabilityService: AvailabilityService,
    private calendarService: CalendarService,
    private notificationService: NotificationService,
  ) {}

  async create(userId: string, dto: CreateBookingDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Convert guest timezone to UTC
    const guestStart = DateTime.fromISO(dto.startAt, { zone: dto.timezone }).toUTC().toJSDate();
    const guestEnd = DateTime.fromISO(dto.endAt, { zone: dto.timezone }).toUTC().toJSDate();

    // Validate availability
    await this.validateAvailability(userId, guestStart, guestEnd, user.timezone);

    // Check for conflicts
    await this.checkConflicts(userId, guestStart, guestEnd);

    // Create booking
    const booking = await this.prisma.booking.create({
      data: {
        userId,
        guestEmail: dto.guestEmail,
        guestName: dto.guestName,
        startAt: guestStart,
        endAt: guestEnd,
        timezone: dto.timezone,
        status: 'CONFIRMED',
        notes: dto.notes,
      },
    });

    // Create calendar event
    try {
      const calendarEvent = await this.calendarService.createEvent(userId, {
        summary: `Meeting with ${dto.guestName || dto.guestEmail}`,
        description: dto.notes || '',
        start: guestStart,
        end: guestEnd,
        attendeeEmail: dto.guestEmail,
      });

      if (calendarEvent) {
        await this.prisma.booking.update({
          where: { id: booking.id },
          data: { calendarEventId: calendarEvent.id },
        });
      }
    } catch (error) {
      console.error('Error creating calendar event:', error);
      // Continue even if calendar creation fails
    }

    // Send confirmation emails
    await this.notificationService.sendBookingConfirmation(booking);

    return booking;
  }

  async findAll(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: { startAt: 'desc' },
    });
  }

  async findUpcoming(userId: string) {
    const now = new Date();
    return this.prisma.booking.findMany({
      where: {
        userId,
        startAt: { gte: now },
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
      orderBy: { startAt: 'asc' },
    });
  }

  async cancel(id: string, userId: string) {
    const booking = await this.prisma.booking.findFirst({
      where: { id, userId },
    });

    if (!booking) {
      throw new BadRequestException('Booking not found');
    }

    if (booking.status === 'CANCELLED') {
      throw new BadRequestException('Booking already cancelled');
    }

    // Cancel calendar event
    if (booking.calendarEventId) {
      try {
        await this.calendarService.cancelEvent(userId, booking.calendarEventId);
      } catch (error) {
        console.error('Error cancelling calendar event:', error);
      }
    }

    // Update booking
    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    // Send cancellation email
    await this.notificationService.sendBookingCancellation(updated);

    return updated;
  }

  private async validateAvailability(
    userId: string,
    startAt: Date,
    endAt: Date,
    userTimezone: string,
  ) {
    const dayOfWeek = startAt.getUTCDay();
    const availabilities = await this.availabilityService.findByUserAndDay(
      userId,
      dayOfWeek,
    );

    if (availabilities.length === 0) {
      throw new BadRequestException('No availability for this day');
    }

    // Convert UTC to user timezone for comparison
    const userStart = DateTime.fromJSDate(startAt, { zone: 'utc' }).setZone(userTimezone).toJSDate();
    const userEnd = DateTime.fromJSDate(endAt, { zone: 'utc' }).setZone(userTimezone).toJSDate();

    const startTimeStr = format(userStart, 'HH:mm');
    const endTimeStr = format(userEnd, 'HH:mm');

    const isAvailable = availabilities.some((avail) => {
      return (
        startTimeStr >= avail.startTime &&
        endTimeStr <= avail.endTime
      );
    });

    if (!isAvailable) {
      throw new BadRequestException('Time slot not available');
    }
  }

  private async checkConflicts(userId: string, startAt: Date, endAt: Date) {
    // Check database conflicts
    const existingBooking = await this.prisma.booking.findFirst({
      where: {
        userId,
        status: { in: ['CONFIRMED', 'PENDING'] },
        OR: [
          {
            startAt: { lte: startAt },
            endAt: { gt: startAt },
          },
          {
            startAt: { lt: endAt },
            endAt: { gte: endAt },
          },
          {
            startAt: { gte: startAt },
            endAt: { lte: endAt },
          },
        ],
      },
    });

    if (existingBooking) {
      throw new ConflictException('Time slot already booked');
    }

    // Check calendar conflicts
    try {
      const calendarConflicts = await this.calendarService.checkConflicts(
        userId,
        startAt,
        endAt,
      );
      if (calendarConflicts.length > 0) {
        throw new ConflictException('Time slot conflicts with calendar');
      }
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      // If calendar check fails, continue (calendar might not be connected)
      console.warn('Calendar conflict check failed:', error);
    }
  }

  async getPublicSlots(userId: string, date: string, timezone: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const requestedDate = parse(date, 'yyyy-MM-dd', new Date());
    const dayOfWeek = requestedDate.getDay();
    const availabilities = await this.availabilityService.findByUserAndDay(
      userId,
      dayOfWeek,
    );

    if (availabilities.length === 0) {
      return [];
    }

    // Get existing bookings for this date
    const startOfRequestedDate = startOfDay(requestedDate);
    const endOfRequestedDate = addMinutes(startOfDay(requestedDate), 24 * 60 - 1);

    const bookings = await this.prisma.booking.findMany({
      where: {
        userId,
        startAt: {
          gte: startOfRequestedDate,
          lte: endOfRequestedDate,
        },
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
    });

    // Generate available slots
    const slots: Array<{ start: Date; end: Date }> = [];

    for (const avail of availabilities) {
      const [startHour, startMinute] = avail.startTime.split(':').map(Number);
      const [endHour, endMinute] = avail.endTime.split(':').map(Number);

      let currentTime = new Date(requestedDate);
      currentTime.setHours(startHour, startMinute, 0, 0);

      const endTime = new Date(requestedDate);
      endTime.setHours(endHour, endMinute, 0, 0);

      while (currentTime < endTime) {
        const slotEnd = addMinutes(currentTime, avail.duration);

        if (slotEnd > endTime) {
          break;
        }

        // Check if slot conflicts with existing booking
        const slotStartUtc = DateTime.fromJSDate(currentTime, { zone: user.timezone }).toUTC().toJSDate();
        const slotEndUtc = DateTime.fromJSDate(slotEnd, { zone: user.timezone }).toUTC().toJSDate();

        const hasConflict = bookings.some((booking) => {
          return (
            (slotStartUtc >= booking.startAt && slotStartUtc < booking.endAt) ||
            (slotEndUtc > booking.startAt && slotEndUtc <= booking.endAt) ||
            (slotStartUtc <= booking.startAt && slotEndUtc >= booking.endAt)
          );
        });

        if (!hasConflict) {
          slots.push({
            start: slotStartUtc,
            end: slotEndUtc,
          });
        }

        currentTime = addMinutes(slotEnd, avail.buffer);
      }
    }

    // Convert to guest timezone
    return slots.map((slot) => ({
      start: DateTime.fromJSDate(slot.start, { zone: 'utc' }).setZone(timezone).toJSDate(),
      end: DateTime.fromJSDate(slot.end, { zone: 'utc' }).setZone(timezone).toJSDate(),
    }));
  }
}

