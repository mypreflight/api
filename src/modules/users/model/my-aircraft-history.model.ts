import { ApiProperty } from '@nestjs/swagger';
import { Airframe } from '../../airframes/model/airframe.model';
import {
  MyFlightHistoryAirport,
  MyFlightHistoryOperator,
} from '../../flights/model/my-flight-history.model';

export class MyAircraftHistoryFlight {
  @ApiProperty({ description: 'Flight unique identifier', format: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Flight number', example: 'AY62' })
  flightNumber!: string;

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
    description:
      'Airport the aircraft came on block at: the diversion airport when the flight diverted, otherwise the destination. Null until the flight is on block',
    type: MyFlightHistoryAirport,
    nullable: true,
  })
  landingAirport!: MyFlightHistoryAirport | null;

  @ApiProperty({
    description: 'When the aircraft left its stand',
    type: Date,
    nullable: true,
    example: '2026-12-14T09:05:00.000Z',
  })
  actualOffBlockTime!: Date | null;

  @ApiProperty({
    description: 'When the aircraft came on block',
    type: Date,
    nullable: true,
    example: '2026-12-14T22:15:00.000Z',
  })
  actualOnBlockTime!: Date | null;
}

export class MyAircraftHistoryEntry {
  @ApiProperty({ description: 'Aircraft unique identifier', format: 'uuid' })
  id!: string;

  @ApiProperty({
    description: 'Aircraft registration matching act of registration',
    example: 'OH-LWL',
  })
  registration!: string;

  @ApiProperty({
    description: 'Airframe that describes this aircraft type',
    type: Airframe,
  })
  airframe!: Airframe;

  @ApiProperty({
    description: 'Aircraft livery description and age',
    example: 'Marimekko Kivet Color 2025',
  })
  livery!: string;

  @ApiProperty({
    description:
      'Whether Operations confirmed the aircraft; one a SimBrief import added stays unconfirmed until they do',
    example: true,
  })
  isConfirmed!: boolean;

  @ApiProperty({
    description: 'Operator of the latest flight the user flew the aircraft on',
    type: MyFlightHistoryOperator,
  })
  operator!: MyFlightHistoryOperator;

  @ApiProperty({
    description: 'Airport the aircraft is at now, or last left',
    type: MyFlightHistoryAirport,
    nullable: true,
  })
  lastAirport!: MyFlightHistoryAirport | null;

  @ApiProperty({
    description: 'When the aircraft reached its last airport',
    type: Date,
    nullable: true,
    example: '2026-12-14T22:15:00.000Z',
  })
  lastAirportUpdatedAt!: Date | null;

  @ApiProperty({
    description:
      'Every flight the user checked in on as captain of the aircraft, the latest check-in first',
    type: MyAircraftHistoryFlight,
    isArray: true,
  })
  flights!: MyAircraftHistoryFlight[];
}

export type MyAircraftHistoryLeg = {
  aircraft: Omit<MyAircraftHistoryEntry, 'operator' | 'flights'>;
  operator: MyFlightHistoryOperator;
  flight: MyAircraftHistoryFlight;
};
