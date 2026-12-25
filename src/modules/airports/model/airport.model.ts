import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsTimeZone,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CountryRef } from '../../countries/model/country.model';
import { CityRef } from './city.model';

export enum Continent {
  Africa = 'africa',
  Antarctica = 'antarctica',
  Asia = 'asia',
  Europe = 'europe',
  NorthAmerica = 'north_america',
  Oceania = 'oceania',
  SouthAmerica = 'south_america',
}

export enum DataQuality {
  Low = 'low',
  High = 'high',
  Flagship = 'flagship',
}

export enum AerodromeType {
  InternationalHub = 'international_hub',
  Commercial = 'commercial',
  Local = 'local',
  Business = 'business',
}

export class AnnualPassengers {
  @ApiProperty({
    description:
      'Passengers in a year, arriving and departing. A source that counts boardings only is doubled before it is stored.',
    example: 63100559,
  })
  @IsInt()
  @Min(0)
  @Max(1_000_000_000)
  count!: number;

  @ApiProperty({
    description:
      'The year counted. A financial year goes by the calendar year it starts in.',
    example: 2025,
  })
  @IsInt()
  @Min(1950)
  @Max(2100)
  year!: number;

  @ApiProperty({
    description: 'Who published the count, worded to be shown beside it',
    example: 'Eurostat',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  source!: string;
}

export class Coordinates {
  @ApiProperty({
    description: 'Airport longitude in decimal degrees',
    example: 8.55835,
  })
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiProperty({
    description: 'Airport latitude in decimal degrees',
    example: 50.026706,
  })
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-90)
  @Max(90)
  latitude!: number;
}

export class Airport {
  @ApiProperty({
    description: 'Airport unique system identifier',
    example: 'ba9ac708-0cef-4d92-a824-4e95f60bd752',
  })
  id!: string;

  @ApiProperty({
    description: 'Airport ICAO code',
    example: 'EDDF',
  })
  @IsString()
  @IsNotEmpty()
  @Length(4, 4)
  icaoCode!: string;

  @ApiProperty({
    description: 'Airport IATA code',
    example: 'FRA',
  })
  @IsString()
  @IsNotEmpty()
  @Length(3, 3)
  iataCode!: string;

  @ApiProperty({
    description: 'Airport name',
    example: 'Frankfurt Rhein/Main',
  })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    description: 'City where airport is located',
    type: CityRef,
  })
  city!: CityRef;

  @ApiProperty({
    description: 'Country where airport is located',
    type: CountryRef,
  })
  country!: CountryRef;

  @ApiProperty({
    description: 'IANA standard timezone',
    example: 'Europe/Berlin',
  })
  @IsString()
  @IsTimeZone()
  @IsNotEmpty()
  timezone!: string;

  @ApiProperty({
    description: 'Airport coordinates',
    type: Coordinates,
  })
  @Type(() => Coordinates)
  @IsNotEmpty()
  location!: Coordinates;

  @ApiProperty({
    description: 'Continent where airport is located',
    example: Continent.Europe,
    enum: Continent,
  })
  @IsNotEmpty()
  @IsEnum(Continent)
  continent!: Continent;

  @ApiProperty({
    description:
      'Completeness of the curated data held for this airport. Defaults to `low`, which is where an airport imported from SkyLink starts — it arrives without a boundary shape, terminals, gates or runways.',
    example: DataQuality.Low,
    enum: DataQuality,
    required: false,
  })
  @IsOptional()
  @IsEnum(DataQuality)
  dataQuality?: DataQuality;

  @ApiProperty({
    description:
      "What kind of airport this is, by its significance and not by how complete its data is: a hub for long-haul connections, an airport airlines serve with a million passengers a year or more, a smaller one, or one used mostly by business jets. Operations set it; nothing works it out from the passenger count. Null until someone has. A flight's airports leave it out.",
    example: AerodromeType.InternationalHub,
    enum: AerodromeType,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(AerodromeType)
  aerodromeType?: AerodromeType | null;

  @ApiProperty({
    description:
      "How many passengers the airport handles in a year, with the year and the source. Null when no published count is known, which is never estimated. A flight's airports leave it out.",
    type: AnnualPassengers,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => AnnualPassengers)
  annualPassengers?: AnnualPassengers | null;

  @ApiProperty({
    description: 'Airport boundary polygon as a list of coordinates',
    type: [Coordinates],
    minItems: 3,
    required: false,
    nullable: true,
    default: null,
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(3)
  @ValidateNested({ each: true })
  @Type(() => Coordinates)
  shape?: Coordinates[] | null;
}

export enum AirportType {
  Departure = 'departure',
  Destination = 'destination',
  DestinationAlternate = 'destination_alternate',
  EtopsEntry = 'etops_entry',
  EtopsExit = 'etops_exit',
  EtopsSuitable = 'etops_suitable',
  EnrouteAlternate = 'enroute_alternate',
}

export class AirportWithType extends Airport {
  @ApiProperty({
    description: 'Airport type',
    example: 'departure',
    enum: AirportType,
  })
  type!: AirportType;
}

export type ImportedAirport = {
  airportId: string;
  created: boolean;
};
