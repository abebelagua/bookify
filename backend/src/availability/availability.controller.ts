import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AvailabilityService } from './availability.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';

@Controller('availability')
@UseGuards(AuthGuard('jwt'))
export class AvailabilityController {
  constructor(private availabilityService: AvailabilityService) {}

  @Post()
  async create(@Req() req: any, @Body() dto: CreateAvailabilityDto) {
    return this.availabilityService.create(req.user.id, dto);
  }

  @Get()
  async findAll(@Req() req: any) {
    return this.availabilityService.findAll(req.user.id);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Req() req: any,
    @Body() dto: UpdateAvailabilityDto,
  ) {
    return this.availabilityService.update(id, req.user.id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    return this.availabilityService.remove(id, req.user.id);
  }
}

