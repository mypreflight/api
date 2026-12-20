import { ApiProperty } from '@nestjs/swagger';
import { FlightServiceType, FlightStatus } from './flight.model';

/**
 * A report the receiver took longer ago than this means the Transponder has
 * gone quiet, so the flight leaves the live map. It reports every 10 seconds
 * below 10,000 ft and every 30 above.
 */
export const LIVE_POSITION_MAX_AGE_SECONDS = 600;

/** How many arrived flights the live map lists while nobody is in the air. */
export const RECENT_FLIGHTS_LISTED = 8;

export class LiveFlightOperator {
  @ApiProperty({ description: 'ICAO airline code', example: 'DLH' })
  icaoCode!: string;

  @ApiProperty({ description: 'IATA airline code', example: 'LH' })
  iataCode!: string;

  @ApiProperty({ description: 'Short name', example: 'Lufthansa' })
  shortName!: string;
}

export class LivePosition {
  @ApiProperty({
    description:
      'How many seconds before this answer the receiver took the position',
    example: 12,
    minimum: 0,
  })
  ageSeconds!: number;

  @ApiProperty({ example: 50.0379, minimum: -90, maximum: 90 })
  latitude!: number;

  @ApiProperty({ example: 8.5622, minimum: -180, maximum: 180 })
  longitude!: number;

  @ApiProperty({
    description: 'Altitude in feet',
    example: 36000,
    type: Number,
    nullable: true,
  })
  altitude!: number | null;

  @ApiProperty({
    description: 'Ground speed in knots',
    example: 488,
    type: Number,
    nullable: true,
  })
  groundSpeed!: number | null;

  @ApiProperty({
    description: 'Track over the ground in degrees true',
    example: 287,
    type: Number,
    nullable: true,
  })
  track!: number | null;

  @ApiProperty({
    description: 'Whether the aircraft is on the ground',
    example: false,
    type: Boolean,
    nullable: true,
  })
  isOnGround!: boolean | null;
}

export class LiveFlight {
  @ApiProperty({
    description: 'Flight unique identifier',
    example: '3f0c6b2e-6f1a-4f6e-9d5b-2a1c7e4b9d10',
  })
  id!: string;

  @ApiProperty({ example: 'LH400' })
  flightNumber!: string;

  @ApiProperty({ description: 'Flight status', enum: FlightStatus })
  status!: FlightStatus;

  @ApiProperty({
    description:
      'Whether the flight carries passengers or cargo, so the web app words boarding or loading',
    enum: FlightServiceType,
  })
  serviceType!: FlightServiceType;

  @ApiProperty({ type: LiveFlightOperator })
  operator!: LiveFlightOperator;

  @ApiProperty({
    description: "The aircraft's registration",
    example: 'D-ABYA',
  })
  registration!: string;

  @ApiProperty({
    description: "The departure airport's ICAO code",
    example: 'EDDF',
  })
  departure!: string;

  @ApiProperty({
    description: "The destination airport's ICAO code",
    example: 'KJFK',
  })
  destination!: string;

  @ApiProperty({ type: LivePosition })
  position!: LivePosition;
}

export class RecentFlight {
  @ApiProperty({
    description: 'Flight unique identifier',
    example: '3f0c6b2e-6f1a-4f6e-9d5b-2a1c7e4b9d10',
  })
  id!: string;

  @ApiProperty({ example: 'LH400' })
  flightNumber!: string;

  @ApiProperty({ type: LiveFlightOperator })
  operator!: LiveFlightOperator;

  @ApiProperty({
    description: "The departure airport's ICAO code",
    example: 'EDDF',
  })
  departure!: string;

  @ApiProperty({
    description: "The destination airport's ICAO code",
    example: 'KJFK',
  })
  destination!: string;

  @ApiProperty({
    description:
      "The ICAO code of the airport a declared diversion took the flight to, where it came on block instead of its destination; null when it wasn't diverted",
    example: 'KBOS',
    type: String,
    nullable: true,
  })
  diversion!: string | null;

  @ApiProperty({
    description: 'When the flight came on block',
    example: '2026-12-20T14:41:00.000Z',
  })
  onBlockTime!: Date;
}

/**
 * A public flight in the tracking window, before its position is known, with
 * the callsign its position is found under. The callsign stays out of the
 * answer, which carries only what the map draws.
 */
export interface LiveFlightCandidate extends Omit<LiveFlight, 'position'> {
  callsign: string;
}
