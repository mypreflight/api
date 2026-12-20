import { ApiProperty } from '@nestjs/swagger';
import { FlightServiceType, FlightStatus } from './flight.model';

/**
 * A report the receiver took longer ago than this means the Transponder has
 * gone quiet, so the flight leaves the live map. It reports every 10 seconds
 * below 10,000 ft and every 30 above.
 */
export const LIVE_POSITION_MAX_AGE_SECONDS = 600;

export class LiveFlightAirport {
  @ApiProperty({ description: 'ICAO code', example: 'EDDF' })
  icaoCode!: string;

  @ApiProperty({ description: 'IATA code', example: 'FRA' })
  iataCode!: string;
}

export class LiveFlightAircraft {
  @ApiProperty({ description: 'ICAO type designator', example: 'B748' })
  type!: string;

  @ApiProperty({ description: 'Registration', example: 'D-ABYA' })
  registration!: string;
}

export class LiveFlightOperator {
  @ApiProperty({ description: 'ICAO airline code', example: 'DLH' })
  icaoCode!: string;

  @ApiProperty({ description: 'IATA airline code', example: 'LH' })
  iataCode!: string;

  @ApiProperty({ description: 'Short name', example: 'Lufthansa' })
  shortName!: string;

  @ApiProperty({
    description:
      "The airline's logo, which the web app shows where it has no tail fin for the airline",
    example:
      'https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/condor.png',
    type: String,
    nullable: true,
  })
  logoUrl!: string | null;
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

  @ApiProperty({
    description: 'Callsign the Transponder reports under',
    example: 'DLH400',
  })
  callsign!: string;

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

  @ApiProperty({ type: LiveFlightAircraft })
  aircraft!: LiveFlightAircraft;

  @ApiProperty({ type: LiveFlightAirport })
  departure!: LiveFlightAirport;

  @ApiProperty({ type: LiveFlightAirport })
  destination!: LiveFlightAirport;

  @ApiProperty({ type: LivePosition })
  position!: LivePosition;
}

/** A public flight in the tracking window, before its position is known. */
export type LiveFlightCandidate = Omit<LiveFlight, 'position'>;
