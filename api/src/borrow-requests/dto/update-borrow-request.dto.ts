import { IsEnum, IsOptional, IsString, IsDateString, MaxLength } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  @IsDateString()
  @IsOptional()
  returnDate?: string; // required when status = RETURNED

  @IsString()
  @IsOptional()
  @MaxLength(500)
  notes?: string;
}