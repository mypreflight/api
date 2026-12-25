import { PickType } from '@nestjs/swagger';
import { Transform, TransformFnParams } from 'class-transformer';
import {
  ArrayMaxSize,
  IsEnum,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';
import {
  AirportType,
  AirportWithType,
} from '../../../../airports/model/airport.model';
import {
  FlightFlag,
  FlightListSort,
  FlightStatus,
} from '../../../model/flight.model';
import { FlightListFilters } from './flight.dto';

const FILTER_VALUES_LIMIT = 50;

const LISTED_STATUSES = [
  ...Object.values(FlightStatus),
  ...Object.values(FlightFlag),
];

const UTC_DAY = /^[12]\d{3}-\d{2}-\d{2}$/;

const CAPTAIN_ID_OR_NONE =
  /^(none|[\da-fA-F]{8}-[\da-fA-F]{4}-[\da-fA-F]{4}-[\da-fA-F]{4}-[\da-fA-F]{12})$/;

// A query parameter sent once arrives as a string, sent more than once as an array
function toList({ value }: TransformFnParams): unknown {
  return value === undefined || Array.isArray(value) ? value : [value];
}

export class FlightListV2Filters extends PickType(FlightListFilters, [
  'phase',
  'page',
  'limit',
  'order',
  'captain',
]) {
  @IsOptional()
  @IsEnum(FlightListSort)
  sort: FlightListSort = FlightListSort.ScheduledOffBlockTime;

  @IsOptional()
  @Transform(toList)
  @ArrayMaxSize(FILTER_VALUES_LIMIT)
  @Matches(CAPTAIN_ID_OR_NONE, {
    each: true,
    message: 'each value in captainId must be a UUID or none',
  })
  captainId?: string[];

  @IsOptional()
  @Transform(toList)
  @ArrayMaxSize(FILTER_VALUES_LIMIT)
  @IsUUID(undefined, { each: true })
  departureAirportId?: string[];

  @IsOptional()
  @Transform(toList)
  @ArrayMaxSize(FILTER_VALUES_LIMIT)
  @IsUUID(undefined, { each: true })
  destinationAirportId?: string[];

  @IsOptional()
  @Transform(toList)
  @ArrayMaxSize(FILTER_VALUES_LIMIT)
  @IsIn(LISTED_STATUSES, { each: true })
  status?: (FlightStatus | FlightFlag)[];

  @IsOptional()
  @Matches(UTC_DAY, { message: 'scheduledFrom must be a YYYY-MM-DD day' })
  @IsISO8601({ strict: true })
  scheduledFrom?: string;

  @IsOptional()
  @Matches(UTC_DAY, { message: 'scheduledTo must be a YYYY-MM-DD day' })
  @IsISO8601({ strict: true })
  scheduledTo?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  search?: string;
}

// What either version of the flight list can ask for
export type FlightListCriteria = FlightListFilters &
  Partial<Omit<FlightListV2Filters, keyof FlightListFilters>>;

export class FlightCaptainListFilters extends PickType(FlightListV2Filters, [
  'phase',
]) {}

export class FlightAirportListFilters extends PickType(FlightListV2Filters, [
  'phase',
]) {
  @IsOptional()
  @IsEnum(AirportType)
  type?: AirportType;
}

export class FlightAirport extends PickType(AirportWithType, [
  'id',
  'icaoCode',
  'iataCode',
  'name',
  'city',
]) {}
