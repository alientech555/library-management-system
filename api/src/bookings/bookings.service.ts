import { Injectable, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: { space: string; date: string; startTime: string; endTime: string; notes?: string }) {
    // Basic time sanity check
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    try {
      return await this.prisma.booking.create({
        data: {
          space: dto.space,
          date: new Date(dto.date),
          startTime: dto.startTime,
          endTime: dto.endTime,
          notes: dto.notes,
          userId,
        },
        include: { user: { select: { id: true, name: true, email: true } } },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
        throw new BadRequestException('Invalid user reference');
      }
      throw err;
    }
  }

  async findAllForUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
  }
}