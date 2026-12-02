import { Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  // Optional override for the due date when marking a request BORROWED
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dueDate?: Date;
}