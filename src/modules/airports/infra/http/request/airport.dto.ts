import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { Transform, TransformFnParams, Type } from 'class-transformer';
import { Airport, Continent, DataQuality } from '../../../model/airport.model';
import {
  NEAREST_AIRPORTS_DEFAULT_LIMIT,
  NEAREST_AIRPORTS_MAX_LIMIT,
} from '../../../model/nearest-airport.model';
import { IsCountryCode } from '../../../../countries/infra/http/request/is-country-code.validator';
import { normalizeCountryCode } from '../../../../countries/model/mapper/country.mapper';
import { GetRunwayResponse } from './runway.dto';
import { AirportOsmUpdateFailure } from '../../../model/osm-update.model';

export class CreateAirportRequest extends OmitType(Airport, [
  'id',
  'country',
  'city',
]) {
  @ApiProperty({
    description: 'Name of the city the airport is in',
    example: 'Frankfurt',
  })
  @IsString()
  @IsNotEmpty()
  city!: string;

  @ApiProperty({
    description: 'ISO 3166-1 alpha-2 code of the country the airport is in',
    example: 'DE',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? normalizeCountryCode(value) : value,
  )
  @IsCountryCode()
  country!: string;
}

export class UpdateAirportResponse extends PartialType(CreateAirportRequest) {}

export class ImportAirportRequest {
  @ApiProperty({
    description:
      'IATA code of the airport to create; SkyLink fills in everything else',
    example: 'BRE',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @Matches(/^[A-Z]{3}$/, { message: 'iataCode must be three letters' })
  iataCode!: string;
}

export class GetAirportResponse extends Airport {
  @ApiProperty({
    description:
      "Whether OpenStreetMap's boundary, runways, terminals, stands and gates are still to be imported into this airport in the background, unreviewed. An airport Operations create from its IATA code, or one a SimBrief plan names that we did not hold, waits for this import until it succeeds or fails for good.",
    example: false,
  })
  awaitsOsmUpdate!: boolean;

  @ApiProperty({
    description:
      'Why the last attempt to import OpenStreetMap data in the background failed: while the airport waits for another attempt, or after the last one. Null when no attempt failed, after one succeeded, and once Operations apply OpenStreetMap data themselves.',
    type: AirportOsmUpdateFailure,
    nullable: true,
  })
  osmUpdateFailure!: AirportOsmUpdateFailure | null;

  @ApiProperty({
    description:
      "When the airport's own data last changed: its record, runways, terminals, parking positions, gates or ground detail, by hand, by an accepted proposal or by an import. An import that failed or found nothing new does not move it. Null when nothing has changed since the history is kept.",
    type: Date,
    nullable: true,
    example: '2026-12-23T12:32:00.000Z',
  })
  lastDataUpdate!: Date | null;
}

export class ListedAirportResponse extends OmitType(GetAirportResponse, [
  'shape',
]) {}

export class AirportListFilters {
  @ApiProperty({ required: false, enum: Continent })
  @IsEnum(Continent)
  @IsOptional()
  continent?: Continent;

  @ApiProperty({ required: false, enum: DataQuality })
  @IsEnum(DataQuality)
  @IsOptional()
  dataQuality?: DataQuality;
}

// A blank coordinate stays blank and fails as a missing number, where
// `@Type(() => Number)` would read it as 0, which is a coordinate.
const toCoordinate = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' && value.trim() !== '' ? Number(value) : value;

export class NearestAirportsFilters {
  @ApiProperty({
    description: 'Latitude of the point, in decimal degrees',
    example: 40.6413,
    minimum: -90,
    maximum: 90,
  })
  @Transform(toCoordinate)
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({
    description: 'Longitude of the point, in decimal degrees',
    example: -73.7781,
    minimum: -180,
    maximum: 180,
  })
  @Transform(toCoordinate)
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiPropertyOptional({
    description: 'Maximum number of airports to return',
    example: NEAREST_AIRPORTS_DEFAULT_LIMIT,
    default: NEAREST_AIRPORTS_DEFAULT_LIMIT,
    minimum: 1,
    maximum: NEAREST_AIRPORTS_MAX_LIMIT,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(NEAREST_AIRPORTS_MAX_LIMIT)
  limit: number = NEAREST_AIRPORTS_DEFAULT_LIMIT;
}

export class GetNearestAirportResponse extends GetAirportResponse {
  @ApiProperty({
    description:
      'Great-circle distance from the point, in whole nautical miles',
    example: 82,
  })
  distanceNm!: number;

  @ApiProperty({
    description: 'Runways at the airport, ordered by designator',
    type: GetRunwayResponse,
    isArray: true,
  })
  runways!: GetRunwayResponse[];
}
