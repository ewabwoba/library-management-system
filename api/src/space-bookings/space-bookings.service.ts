import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSpaceBookingDto } from './dto/create-space-booking.dto.js';

@Injectable()
export class SpaceBookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateSpaceBookingDto) {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);

    if (!Number.isFinite(startAt.getTime()) || !Number.isFinite(endAt.getTime())) {
      throw new BadRequestException('Provide valid ISO 8601 start and end timestamps.');
    }
    if (endAt <= startAt) {
      throw new BadRequestException('Booking end time must be later than start time.');
    }
    if (startAt <= new Date()) {
      throw new BadRequestException('Bookings must start in the future.');
    }

    const space = dto.space.trim();

    try {
      return await this.prisma.$transaction(async (tx) => {
        const overlapping = await tx.spaceBooking.findFirst({
          where: {
            space,
            status: BookingStatus.CONFIRMED,
            startAt: { lt: endAt },
            endAt: { gt: startAt },
          },
          select: { id: true },
        });

        if (overlapping) {
          throw new ConflictException('This space is already booked for part or all of that time.');
        }

        return tx.spaceBooking.create({
          data: { userId, space, startAt, endAt },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('The space was booked concurrently. Please check availability and try again.');
      }
      throw error;
    }
  }

  findMine(userId: number) {
    return this.prisma.spaceBooking.findMany({
      where: { userId },
      orderBy: { startAt: 'asc' },
    });
  }

  async cancel(userId: number, id: number) {
    const booking = await this.prisma.spaceBooking.findFirst({ where: { id, userId } });
    if (!booking) throw new NotFoundException('Booking not found.');

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('This booking has already been cancelled.');
    }

    return this.prisma.spaceBooking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
    });
  }
}
