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

const CAPTAIN =
  /^(me|none|[\da-fA-F]{8}-[\da-fA-F]{4}-[\da-fA-F]{4}-[\da-fA-F]{4}-[\da-fA-F]{12})$/;

// A query parameter sent once arrives as a string, sent more than once as an array
function toList({ value }: TransformFnParams): unknown {
  return value === undefined || Array.isArray(value) ? value : [value];
}

export class FlightListV2Filters extends PickType(FlightListFilters, [
  'phase',
  'page',
  'limit',
  'order',
]) {
  @IsOptional()
  @IsEnum(FlightListSort)
  sort: FlightListSort = FlightListSort.ScheduledOffBlockTime;

  @IsOptional()
  @Transform(toList)
  @ArrayMaxSize(FILTER_VALUES_LIMIT)
  @Matches(CAPTAIN, {
    each: true,
    message: 'each value in captain must be a UUID, me or none',
  })
  captain?: string[];

  @IsOptional()
  @Transform(toList)
  @ArrayMaxSize(FILTER_VALUES_LIMIT)
  @IsUUID(undefined, { each: true })
  aircraft?: string[];

  @IsOptional()
  @Transform(toList)
  @ArrayMaxSize(FILTER_VALUES_LIMIT)
  @IsUUID(undefined, { each: true })
  departure?: string[];

  @IsOptional()
  @Transform(toList)
  @ArrayMaxSize(FILTER_VALUES_LIMIT)
  @IsUUID(undefined, { each: true })
  arrival?: string[];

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
export type FlightListCriteria = Omit<FlightListFilters, 'captain'> &
  Partial<Omit<FlightListV2Filters, keyof FlightListFilters>> & {
    captainIds?: string[];
  };
