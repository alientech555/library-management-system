import {
  IsInt, IsString, IsDateString, IsOptional, MaxLength,
  IsPositive, Matches,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBookingDto {
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  spaceId: number;

  @IsDateString()
  date: string; // ISO date string

  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'startTime must be HH:mm (24h)' })
  startTime: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'endTime must be HH:mm (24h)' })
  endTime: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  notes?: string;
}