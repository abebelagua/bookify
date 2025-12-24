import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';

@Injectable()
export class AvailabilityService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateAvailabilityDto) {
    return this.prisma.availability.create({
      data: {
        ...dto,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.availability.findMany({
      where: { userId, isActive: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
  }

  async update(id: string, userId: string, dto: UpdateAvailabilityDto) {
    return this.prisma.availability.update({
      where: { id, userId },
      data: dto,
    });
  }

  async remove(id: string, userId: string) {
    return this.prisma.availability.update({
      where: { id, userId },
      data: { isActive: false },
    });
  }

  async findByUserAndDay(userId: string, dayOfWeek: number) {
    return this.prisma.availability.findMany({
      where: {
        userId,
        dayOfWeek,
        isActive: true,
      },
    });
  }
}

