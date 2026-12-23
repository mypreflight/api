import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class ListClosuresFilters {
  @ApiProperty({
    description:
      'The moment to tell closed from open at, such as an estimated arrival. Now when omitted',
    example: '2026-12-24T03:00:00.000Z',
    type: String,
    format: 'date-time',
    required: false,
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  at?: string;
}
