import { ApiProperty } from '@nestjs/swagger';
import { Transform, TransformFnParams } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import {
  CANCELLATION_NOTE_MAX_LENGTH,
  FlightCancellationReason,
  STATED_CANCELLATION_REASONS,
  StatedCancellationReason,
} from '../../../model/flight-cancellation.model';

export class CancelFlightRequest {
  @ApiProperty({
    description: 'Why the flight is cancelled',
    enum: STATED_CANCELLATION_REASONS,
    example: FlightCancellationReason.SimulatorCrashed,
  })
  @IsIn(STATED_CANCELLATION_REASONS)
  reason!: StatedCancellationReason;

  @ApiProperty({
    description:
      'A short note on the reason, required when the reason is `other`',
    type: 'string',
    required: false,
    nullable: true,
    maxLength: CANCELLATION_NOTE_MAX_LENGTH,
    example: 'The sim froze over the Atlantic.',
  })
  @Transform(({ value }: TransformFnParams) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @ValidateIf(
    (request: CancelFlightRequest, value: unknown) =>
      request.reason === FlightCancellationReason.Other ||
      (value !== undefined && value !== null),
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(CANCELLATION_NOTE_MAX_LENGTH)
  note?: string | null;

  @ApiProperty({
    description:
      'Put a flight operations planned back on the schedule as a new flight, to be flown again. A pilot cannot fly their own import again; they import the plan again instead.',
    required: false,
    default: false,
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  flyAgain?: boolean;
}
