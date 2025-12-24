import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

@Injectable()
export class CalendarService {
  private oauth2Client: OAuth2Client;

  constructor(private prisma: PrismaService) {
    this.oauth2Client = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_CALLBACK_URL,
    );
  }

  async getAuthClient(userId: string): Promise<OAuth2Client | null> {
    const account = await this.prisma.calendarAccount.findFirst({
      where: {
        userId,
        provider: 'google',
        isActive: true,
      },
    });

    if (!account) {
      return null;
    }

    this.oauth2Client.setCredentials({
      access_token: account.accessToken,
      refresh_token: account.refreshToken,
    });

    return this.oauth2Client;
  }

  async createEvent(
    userId: string,
    eventData: {
      summary: string;
      description?: string;
      start: Date;
      end: Date;
      attendeeEmail?: string;
    },
  ) {
    const auth = await this.getAuthClient(userId);
    if (!auth) {
      return null;
    }

    const calendar = google.calendar({ version: 'v3', auth });

    try {
      const event = {
        summary: eventData.summary,
        description: eventData.description || '',
        start: {
          dateTime: eventData.start.toISOString(),
          timeZone: 'UTC',
        },
        end: {
          dateTime: eventData.end.toISOString(),
          timeZone: 'UTC',
        },
        attendees: eventData.attendeeEmail
          ? [{ email: eventData.attendeeEmail }]
          : [],
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 1 day before
            { method: 'popup', minutes: 15 }, // 15 minutes before
          ],
        },
      };

      const response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
      });

      return {
        id: response.data.id,
        htmlLink: response.data.htmlLink,
      };
    } catch (error) {
      console.error('Error creating calendar event:', error);
      throw new BadRequestException('Failed to create calendar event');
    }
  }

  async cancelEvent(userId: string, eventId: string) {
    const auth = await this.getAuthClient(userId);
    if (!auth) {
      return;
    }

    const calendar = google.calendar({ version: 'v3', auth });

    try {
      await calendar.events.delete({
        calendarId: 'primary',
        eventId,
      });
    } catch (error) {
      console.error('Error cancelling calendar event:', error);
    }
  }

  async checkConflicts(userId: string, start: Date, end: Date) {
    const auth = await this.getAuthClient(userId);
    if (!auth) {
      return [];
    }

    const calendar = google.calendar({ version: 'v3', auth });

    try {
      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: start.toISOString(),
        timeMax: end.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
      });

      return response.data.items || [];
    } catch (error) {
      console.error('Error checking calendar conflicts:', error);
      return [];
    }
  }

  async saveCalendarAccount(
    userId: string,
    accessToken: string,
    refreshToken: string,
    expiresAt?: Date,
  ) {
    const existing = await this.prisma.calendarAccount.findFirst({
      where: {
        userId,
        provider: 'google',
      },
    });

    if (existing) {
      return this.prisma.calendarAccount.update({
        where: { id: existing.id },
        data: {
          accessToken,
          refreshToken,
          expiresAt,
          isActive: true,
        },
      });
    }

    return this.prisma.calendarAccount.create({
      data: {
        userId,
        provider: 'google',
        accessToken,
        refreshToken,
        expiresAt,
      },
    });
  }
}

