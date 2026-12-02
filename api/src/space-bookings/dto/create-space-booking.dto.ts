import { IsDateString, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSpaceBookingDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  space: string;

  // Send ISO 8601 timestamps including timezone, e.g. 2026-12-05T09:00:00+03:00
  @IsDateString()
  startAt: string;

  @IsDateString()
  endAt: string;
}
