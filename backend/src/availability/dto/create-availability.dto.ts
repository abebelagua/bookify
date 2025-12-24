import { IsInt, IsString, IsBoolean, IsOptional, Min, Max } from 'class-validator';

export class CreateAvailabilityDto {
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek: number; // 0 = Sunday, 6 = Saturday

  @IsString()
  startTime: string; // Format: "HH:mm"

  @IsString()
  endTime: string; // Format: "HH:mm"

  @IsInt()
  @Min(15)
  @IsOptional()
  duration?: number; // Duration in minutes

  @IsInt()
  @Min(0)
  @IsOptional()
  buffer?: number; // Buffer time in minutes

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

