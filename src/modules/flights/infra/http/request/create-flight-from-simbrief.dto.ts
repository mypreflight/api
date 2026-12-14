import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, ValidateIf } from 'class-validator';

export class CreateFlightFromSimbriefRequest {
  @ApiProperty({
    description:
      'Imports a plan with more passengers than the cabin layout of its aircraft has seats: the passengers are capped at the seats, so the passenger list names no more than that, while payload, zero fuel weight and fuel stay as SimBrief planned them. Without it such a plan is refused. A pilot who refuses such plans in their SimBrief settings cannot import one either way',
    example: true,
    required: false,
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  acceptAboveSeatCapacity?: boolean;
}
