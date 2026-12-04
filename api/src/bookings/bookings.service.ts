import {
  Injectable, ConflictException, BadRequestException, NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * create
   *
   * Server-side conflict check: before inserting, we query for any existing
   * booking on the same space + date whose time range overlaps the new one.
   *
   * Two intervals [s1, e1) and [s2, e2) overlap iff s1 < e2 AND s2 < e1.
   * Since times are stored as "HH:mm" strings in 24h format, lexicographic
   * comparison is equivalent to chronological comparison — no parsing needed.
   */
  async create(userId: number, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) throw new NotFoundException(`Space #${dto.spaceId} not found`);

    const bookingDate = new Date(dto.date);

    // Conflict check: any booking for the same space + date with overlapping time?
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date:    bookingDate,
        status:  { not: 'CANCELLED' }, // cancelled bookings don't block
        AND: [
          { startTime: { lt: dto.endTime } },   // existingStart < newEnd
          { endTime:   { gt: dto.startTime } }, // existingEnd   > newStart
        ],
      },
    });

    if (conflict) {
      throw new ConflictException(
        `Space "${space.name}" is already booked on ${dto.date} between ` +
        `${conflict.startTime} and ${conflict.endTime}`
      );
    }

    return this.prisma.booking.create({
      data: {
        spaceId:   dto.spaceId,
        date:      bookingDate,
        startTime: dto.startTime,
        endTime:   dto.endTime,
        notes:     dto.notes,
        userId,
      },
      include: {
        space: true,
        user:  { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findAllForUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: { date: 'desc' },
    });
  }

  /** Admin: list every booking. */
  async findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user:  { select: { id: true, name: true, email: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  async cancel(userId: number, id: number, isLibrarian: boolean) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking #${id} not found`);
    if (!isLibrarian && booking.userId !== userId) {
      throw new BadRequestException('You can only cancel your own bookings');
    }
    return this.prisma.booking.update({
      where: { id },
      data:  { status: 'CANCELLED' },
    });
  }
}