import { ApiProperty } from '@nestjs/swagger';
import { FlightStatus } from '../../flights/model/flight.model';
import { AirportType } from '../../airports/model/airport.model';
import { FullTimesheet } from '../../flights/model/timesheet.model';

export const DISCORD_PRESENCE_SMALL_IMAGE_KEY = 'flight-tracker';
export const DISCORD_PRESENCE_LARGE_IMAGE_KEY = 'msfs 2024';

export type PresenceAirport = {
  type: AirportType;
  city: { name: string };
  iataCode: string;
};

export type PresenceFlight = {
  status: FlightStatus;
  timesheet: FullTimesheet;
  airports: PresenceAirport[];
};

export class DiscordPresence {
  @ApiProperty({
    description:
      'Flight status with the time it is next due at, ready to show as the activity state',
    example: 'Cruise, landing at 13:30 UTC',
  })
  state!: string;

  @ApiProperty({
    description: 'Route of the flight, ready to show as the activity details',
    example: 'Barcelona (BCN) -> New York (JFK)',
  })
  details!: string;

  @ApiProperty({
    description:
      'Estimated off-block time, the moment the activity counts up from',
    example: '2026-08-13T11:40:00.000Z',
    type: String,
    format: 'date-time',
    nullable: true,
  })
  startTimestamp!: Date | null;

  @ApiProperty({
    description:
      'Estimated landing time, the moment the activity counts down to',
    example: '2026-08-13T13:30:00.000Z',
    type: String,
    format: 'date-time',
    nullable: true,
  })
  endTimestamp!: Date | null;

  @ApiProperty({
    description: 'Asset key of the small activity image',
    example: DISCORD_PRESENCE_SMALL_IMAGE_KEY,
  })
  smallImageKey!: string;

  @ApiProperty({
    description: 'Asset key of the large activity image',
    example: DISCORD_PRESENCE_LARGE_IMAGE_KEY,
  })
  largeImageKey!: string;
}
