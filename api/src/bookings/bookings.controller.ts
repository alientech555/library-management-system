import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Req() req: any, @Body() dto: any) {
    return this.bookingsService.create(req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.bookingsService.findAllForUser(req.user.id);
  }
}