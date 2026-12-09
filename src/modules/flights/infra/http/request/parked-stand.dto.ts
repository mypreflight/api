import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

export class ReportParkedStandDto {
  @ApiProperty({
    description: 'ICAO code of the airport GSX has the aircraft at',
    example: 'EGLL',
  })
  @IsString()
  @Matches(/^[A-Za-z0-9]{4}$/)
  airport!: string;

  @ApiProperty({
    description:
      'The parking GSX has the aircraft at, as GSX names it: the parking group and the stand, separated by `|`',
    example: 'Terminal 5C (551-596)|Stand 564',
  })
  @IsString()
  @Length(1, 128)
  parking!: string;
}
