import { IsInt, IsOptional, IsString, IsDateString, IsPositive, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBorrowRequestDto {
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  bookId: number;

  @IsDateString()
  dueDate: string; // ISO date string, e.g. "2026-12-20"

  @IsString()
  @IsOptional()
  @MaxLength(500)
  notes?: string;
}