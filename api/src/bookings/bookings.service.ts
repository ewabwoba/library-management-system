import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

const include = {
  space: true,
  user: { select: { id: true, email: true, name: true } },
} satisfies Prisma.BookingInclude;

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const { spaceId, startTime, endTime } = dto;

    if (endTime <= startTime) {
      throw new BadRequestException('endTime must be after startTime');
    }
    if (startTime < new Date()) {
      throw new BadRequestException('startTime must be in the future');
    }

    const space = await this.prisma.space.findUnique({ where: { id: spaceId } });
    if (!space) throw new NotFoundException(`Space ${spaceId} not found`);

    // Two ranges overlap when each one starts before the other ends
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId,
        status: { not: 'CANCELLED' },
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
    });
    if (conflict) {
      throw new ConflictException('This space is already booked for the selected time');
    }

    return this.prisma.booking.create({
      data: { userId, spaceId, startTime, endTime },
      include,
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include,
      orderBy: { startTime: 'asc' },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({ include, orderBy: { startTime: 'asc' } });
  }
}