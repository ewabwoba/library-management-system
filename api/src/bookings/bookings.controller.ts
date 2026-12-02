import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

type AuthedRequest = { user: { id: number; email: string; role: string } };

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post()
  create(@Req() req: AuthedRequest, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get('mine')
  findMine(@Req() req: AuthedRequest) {
    return this.service.findMine(req.user.id);
  }

  // Admin: view all bookings
  @Get()
  @Roles(Role.LIBRARIAN)
  findAll() {
    return this.service.findAll();
  }
}