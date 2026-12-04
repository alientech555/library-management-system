import {
  Injectable, NotFoundException, BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { BorrowStatus, Prisma } from '@prisma/client';
import { calculateFine } from './fine-calculator';

// Library policy: $0.50 per day late. In a real system this would be a
// config value or per-book rate; kept as a constant for clarity here.
const FINE_RATE_PER_DAY = 0.5;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * create
   *
   * A patron submits a borrow request. We:
   *   1. Verify the book exists and has available copies.
   *   2. Ensure the patron doesn't already have an active request for the same book.
   *   3. Create the request in PENDING status.
   */
  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException(`Book #${dto.bookId} not found`);
    if (book.totalCopies <= 0) {
      throw new ConflictException(`Book "${book.title}" has no available copies`);
    }

    const existing = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId: dto.bookId,
        status: { in: [BorrowStatus.PENDING, BorrowStatus.APPROVED, BorrowStatus.BORROWED] },
      },
    });
    if (existing) {
      throw new ConflictException('You already have an active request for this book');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        dueDate: new Date(dto.dueDate),
        notes: dto.notes,
      },
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
  }

  /**
   * updateStatus
   *
   * Librarian-only. Transitions a request through its lifecycle.
   * When status becomes RETURNED, we auto-calculate the fine if the book
   * came back after its due date.
   */
  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException(`Borrow request #${id} not found`);

    // Validate legal transitions.
    this.assertValidTransition(request.status, dto.status);

    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

    // When marking RETURNED, capture today as the return date and compute the fine.
    if (dto.status === BorrowStatus.RETURNED) {
      const returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      data.returnDate = returnDate;
      data.fineAmount = calculateFine(request.dueDate, returnDate, FINE_RATE_PER_DAY);
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: {
        book: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findAllForUser(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: { include: { genre: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const req = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
    if (!req) throw new NotFoundException(`Borrow request #${id} not found`);
    return req;
  }

  /**
   * State-machine guard. Prevents nonsensical transitions like
   * RETURNED → PENDING or REJECTED → BORROWED.
   */
  private assertValidTransition(from: BorrowStatus, to: BorrowStatus) {
    const allowed: Record<BorrowStatus, BorrowStatus[]> = {
      [BorrowStatus.PENDING]:  [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
      [BorrowStatus.APPROVED]: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
      [BorrowStatus.BORROWED]: [BorrowStatus.RETURNED],
      [BorrowStatus.RETURNED]: [],
      [BorrowStatus.REJECTED]: [],
    };
    if (!allowed[from].includes(to)) {
      throw new BadRequestException(`Cannot transition from ${from} to ${to}`);
    }
  }
}