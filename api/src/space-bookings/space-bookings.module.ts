import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { SpaceBookingsController } from './space-bookings.controller.js';
import { SpaceBookingsService } from './space-bookings.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [SpaceBookingsController],
  providers: [SpaceBookingsService],
})
export class SpaceBookingsModule {}
