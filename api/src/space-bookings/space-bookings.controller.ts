import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards, Patch } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { SpaceBookingsService } from './space-bookings.service.js';
import { CreateSpaceBookingDto } from './dto/create-space-booking.dto.js';

type AuthRequest = { user: { id: number } };

@Controller('space-bookings')
@UseGuards(JwtAuthGuard)
export class SpaceBookingsController {
  constructor(private readonly bookings: SpaceBookingsService) {}

  @Post()
  create(@Req() req: AuthRequest, @Body() dto: CreateSpaceBookingDto) {
    return this.bookings.create(req.user.id, dto);
  }

  @Get('mine')
  findMine(@Req() req: AuthRequest) {
    return this.bookings.findMine(req.user.id);
  }

  @Patch(':id/cancel')
  cancel(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.bookings.cancel(req.user.id, id);
  }
}
