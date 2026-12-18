import { ApiProperty } from '@nestjs/swagger';
import { Coordinates } from '../../airports/model/airport.model';
import { CityRef } from '../../airports/model/city.model';
import { OutlinePoint } from './path-outline.model';

const POINT_SCHEMA = {
  type: 'array' as const,
  items: { type: 'number' as const },
  minItems: 2,
  maxItems: 2,
};

export class MyFlightHistoryOperator {
  @ApiProperty({ description: 'Operator unique identifier', format: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Operator ICAO code', example: 'FIN' })
  icaoCode!: string;

  @ApiProperty({ description: 'Operator IATA code', example: 'AY' })
  iataCode!: string;

  @ApiProperty({ description: 'Operator short name', example: 'Finnair' })
  shortName!: string;

  @ApiProperty({
    description: 'Address of the operator logo',
    type: String,
    nullable: true,
    example: null,
  })
  logoUrl!: string | null;
}

export class MyFlightHistoryAirport {
  @ApiProperty({ description: 'Airport unique identifier', format: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Airport ICAO code', example: 'EFHK' })
  icaoCode!: string;

  @ApiProperty({ description: 'Airport IATA code', example: 'HEL' })
  iataCode!: string;

  @ApiProperty({ description: 'Airport name', example: 'Helsinki-Vantaa' })
  name!: string;

  @ApiProperty({ description: 'City the airport serves', type: CityRef })
  city!: CityRef;

  @ApiProperty({ description: 'Airport position', type: Coordinates })
  location!: Coordinates;
}

export class MyFlightHistoryEntry {
  @ApiProperty({ description: 'Flight unique identifier', format: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Flight number', example: 'AY62' })
  flightNumber!: string;

  @ApiProperty({
    description: 'Operator the flight was flown for',
    type: MyFlightHistoryOperator,
  })
  operator!: MyFlightHistoryOperator;

  @ApiProperty({
    description: 'Airport the flight departed from',
    type: MyFlightHistoryAirport,
  })
  departureAirport!: MyFlightHistoryAirport;

  @ApiProperty({
    description: 'Airport the flight was planned to arrive at',
    type: MyFlightHistoryAirport,
  })
  destinationAirport!: MyFlightHistoryAirport;

  @ApiProperty({
    description: 'When the aircraft left its stand',
    type: String,
    format: 'date-time',
    nullable: true,
  })
  actualOffBlockTime!: Date | null;

  @ApiProperty({
    description: 'When the aircraft came on block',
    type: String,
    format: 'date-time',
    nullable: true,
  })
  actualOnBlockTime!: Date | null;

  @ApiProperty({
    type: 'array',
    items: POINT_SCHEMA,
    nullable: true,
    description:
      'The path flown, simplified for drawing a whole history at once: latitude and longitude pairs in flight order, from the first position report to the last, none of the dropped reports further than about 0.6 nm from it. Null when fewer than two positions were recorded. The full path is at GET flight/:id/path.',
    example: [
      [60.3172, 24.9633],
      [61.2145, 40.9312],
      [35.5494, 139.7798],
    ],
  })
  path!: OutlinePoint[] | null;
}
