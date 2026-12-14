import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, ValidateIf } from 'class-validator';

export class UpdateSimbriefSettingsDto {
  @ApiProperty({
    description:
      'Whether importing a SimBrief plan with more passengers than the cabin layout of its aircraft has seats is refused',
    example: true,
    required: false,
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  refusePlansAboveSeatCapacity?: boolean;
}
