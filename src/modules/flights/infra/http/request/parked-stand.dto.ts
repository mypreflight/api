import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  Length,
  Matches,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Coordinates } from '../../../../airports/model/airport.model';
import { ParkedStandReport } from '../../../model/gsx-stand.model';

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

  @ApiProperty({
    description:
      'What GSX says about the stand, as it lists it. `max wingspan 82m`, `jetway` and `underground fuel` are read; everything else is ignored.',
    example: [
      'Gate Heavy',
      'SafeDockTS24',
      'jetway',
      'underground fuel',
      'no stairs',
      'no bus',
      'max wingspan 82m',
    ],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(32)
  @IsString({ each: true })
  @Length(1, 64, { each: true })
  gateProperties?: string[];

  @ApiProperty({
    description:
      'Where the simulator has the aircraft when GSX names the stand',
    type: Coordinates,
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => Coordinates)
  position?: Coordinates;
}

export function toParkedStandReport(
  body: ReportParkedStandDto,
): ParkedStandReport {
  return {
    airportIcaoCode: body.airport,
    parking: body.parking,
    gateProperties: body.gateProperties ?? [],
    position: body.position ?? null,
  };
}
