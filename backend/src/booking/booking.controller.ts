import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('booking')
export class BookingController {
  constructor(private bookingService: BookingService) {}

  @Post()
  async create(@Body() dto: CreateBookingDto) {
    // Public endpoint - no auth required
    // userId should be passed in dto or extracted from public link
    return this.bookingService.create(dto.userId, dto);
  }

  @Get('public/:userId/slots')
  async getPublicSlots(
    @Param('userId') userId: string,
    @Query('date') date: string,
    @Query('timezone') timezone: string = 'UTC',
  ) {
    return this.bookingService.getPublicSlots(userId, date, timezone);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async findAll(@Req() req: any) {
    return this.bookingService.findAll(req.user.id);
  }

  @Get('upcoming')
  @UseGuards(AuthGuard('jwt'))
  async findUpcoming(@Req() req: any) {
    return this.bookingService.findUpcoming(req.user.id);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  async cancel(@Param('id') id: string, @Req() req: any) {
    return this.bookingService.cancel(id, req.user.id);
  }
}

