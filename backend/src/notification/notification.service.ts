import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { PrismaService } from '../prisma/prisma.service';
import { format } from 'date-fns';
import { DateTime } from 'luxon';

@Injectable()
export class NotificationService {
  private resend: Resend;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    if (apiKey) {
      this.resend = new Resend(apiKey);
    }
  }

  async sendBookingConfirmation(booking: any) {
    if (!this.resend) {
      console.log('Resend not configured, skipping email');
      return;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: booking.userId },
    });

    if (!user) {
      return;
    }

    const guestStart = DateTime.fromJSDate(booking.startAt, { zone: 'utc' }).setZone(booking.timezone).toJSDate();
    const guestEnd = DateTime.fromJSDate(booking.endAt, { zone: 'utc' }).setZone(booking.timezone).toJSDate();

    const emailFrom = this.configService.get<string>('EMAIL_FROM') || 'noreply@bookify.com';

    // Email to guest
    try {
      await this.resend.emails.send({
        from: emailFrom,
        to: booking.guestEmail,
        subject: `Booking Confirmed: ${format(guestStart, 'MMM dd, yyyy')}`,
        html: `
          <h2>Booking Confirmed!</h2>
          <p>Hi ${booking.guestName || booking.guestEmail},</p>
          <p>Your booking has been confirmed:</p>
          <ul>
            <li><strong>Date:</strong> ${format(guestStart, 'EEEE, MMMM dd, yyyy')}</li>
            <li><strong>Time:</strong> ${format(guestStart, 'h:mm a')} - ${format(guestEnd, 'h:mm a')}</li>
            <li><strong>Timezone:</strong> ${booking.timezone}</li>
          </ul>
          ${booking.notes ? `<p><strong>Notes:</strong> ${booking.notes}</p>` : ''}
        `,
      });
    } catch (error) {
      console.error('Error sending guest confirmation email:', error);
    }

    // Email to host
    try {
      const hostStart = DateTime.fromJSDate(booking.startAt, { zone: 'utc' }).setZone(user.timezone).toJSDate();
      const hostEnd = DateTime.fromJSDate(booking.endAt, { zone: 'utc' }).setZone(user.timezone).toJSDate();

      await this.resend.emails.send({
        from: emailFrom,
        to: user.email,
        subject: `New Booking: ${format(hostStart, 'MMM dd, yyyy')}`,
        html: `
          <h2>New Booking</h2>
          <p>You have a new booking:</p>
          <ul>
            <li><strong>Guest:</strong> ${booking.guestName || booking.guestEmail} (${booking.guestEmail})</li>
            <li><strong>Date:</strong> ${format(hostStart, 'EEEE, MMMM dd, yyyy')}</li>
            <li><strong>Time:</strong> ${format(hostStart, 'h:mm a')} - ${format(hostEnd, 'h:mm a')}</li>
            <li><strong>Timezone:</strong> ${user.timezone}</li>
          </ul>
          ${booking.notes ? `<p><strong>Notes:</strong> ${booking.notes}</p>` : ''}
        `,
      });
    } catch (error) {
      console.error('Error sending host notification email:', error);
    }
  }

  async sendBookingCancellation(booking: any) {
    if (!this.resend) {
      console.log('Resend not configured, skipping email');
      return;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: booking.userId },
    });

    if (!user) {
      return;
    }

    const guestStart = DateTime.fromJSDate(booking.startAt, { zone: 'utc' }).setZone(booking.timezone).toJSDate();
    const emailFrom = this.configService.get<string>('EMAIL_FROM') || 'noreply@bookify.com';

    // Email to guest
    try {
      await this.resend.emails.send({
        from: emailFrom,
        to: booking.guestEmail,
        subject: `Booking Cancelled: ${format(guestStart, 'MMM dd, yyyy')}`,
        html: `
          <h2>Booking Cancelled</h2>
          <p>Hi ${booking.guestName || booking.guestEmail},</p>
          <p>Your booking for ${format(guestStart, 'EEEE, MMMM dd, yyyy')} has been cancelled.</p>
        `,
      });
    } catch (error) {
      console.error('Error sending cancellation email:', error);
    }
  }

  async sendReminder(booking: any, minutesBefore: number = 1440) {
    // 1440 minutes = 24 hours
    if (!this.resend) {
      return;
    }

    const reminderTime = new Date(booking.startAt);
    reminderTime.setMinutes(reminderTime.getMinutes() - minutesBefore);

    if (reminderTime <= new Date()) {
      // Reminder time has passed
      return;
    }

    // In a real implementation, you'd use a job queue (Bull, Agenda, etc.)
    // to schedule this email
    console.log(`Reminder scheduled for booking ${booking.id} at ${reminderTime}`);
  }
}

