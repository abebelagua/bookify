import { Controller, Get, Post, UseGuards, Req, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CalendarService } from './calendar.service';

@Controller('calendar')
@UseGuards(AuthGuard('jwt'))
export class CalendarController {
  constructor(private calendarService: CalendarService) {}

  @Get('connect')
  async connect(@Req() req: any) {
    // This would initiate OAuth flow
    // In a real implementation, you'd redirect to Google OAuth
    return { message: 'Connect your Google Calendar' };
  }

  @Post('webhook')
  async webhook(@Body() body: any) {
    // Handle Google Calendar webhooks
    console.log('Calendar webhook received:', body);
    return { received: true };
  }
}

