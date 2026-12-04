import {
  IsString, IsNotEmpty, IsInt, IsOptional, IsPositive,
  MinLength, MaxLength, IsISBN,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(255)
  title: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(255)
  author: string;

  @IsISBN()
  isbn: string;

  @IsInt()
  @IsPositive()
  totalCopies: number;

  @IsInt()
  @IsPositive()
  genreId: number;

  @IsInt()
  @IsOptional()
  @IsPositive()
  publishedYear?: number;

  @IsInt()
  @IsOptional()
  @IsPositive()
  pageCount?: number;

  @IsString()
  @IsOptional()
  @MaxLength(2000)
  summary?: string;
}