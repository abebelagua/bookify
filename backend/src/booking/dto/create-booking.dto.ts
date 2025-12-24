import { IsString, IsEmail, IsDateString, IsOptional } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  userId: string;

  @IsEmail()
  guestEmail: string;

  @IsString()
  @IsOptional()
  guestName?: string;

  @IsDateString()
  startAt: string; // ISO string in guest timezone

  @IsDateString()
  endAt: string; // ISO string in guest timezone

  @IsString()
  timezone: string; // Guest timezone (e.g., "America/New_York")

  @IsString()
  @IsOptional()
  notes?: string;
}
