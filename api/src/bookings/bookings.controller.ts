import {
  Controller, Get, Post, Delete, Body, Param, Req,
  ParseIntPipe, UseGuards,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  /** Patron creates a booking (conflict-checked). */
  @Post()
  create(@Req() req: any, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.id, dto);
  }

  /** Patron lists their own bookings. */
  @Get('mine')
  findMine(@Req() req: any) {
    return this.service.findAllForUser(req.user.id);
  }

  /** Admin: list every booking. */
  @Get()
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }

  /** Patron cancels their own booking. */
  @Delete(':id')
  cancel(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    const isLibrarian = req.user.role === 'LIBRARIAN';
    return this.service.cancel(req.user.id, id, isLibrarian);
  }
}