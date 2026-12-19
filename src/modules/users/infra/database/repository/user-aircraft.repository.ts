import { Injectable } from '@nestjs/common';
import { Prisma, UserAircraft } from 'prisma/client/client';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import {
  UserAircraftEntry,
  UserAircraftFlightAirport,
} from '../../../model/user-aircraft.model';
import { findAirframeByType } from '../../../../airframes/data/airframes';
import { AirframeNotFoundError } from '../../../../airframes/model/error/airframe.error';
import {
  AirportType,
  Coordinates,
} from '../../../../airports/model/airport.model';
import { FlightStatus } from '../../../../flights/model/flight.model';
import { MyFlightHistoryAirport } from '../../../../flights/model/my-flight-history.model';
import {
  MyAircraftHistoryEntry,
  MyAircraftHistoryLeg,
} from '../../../model/my-aircraft-history.model';
import { groupLegsByAircraft } from '../../../model/mapper/my-aircraft-history.mapper';

const operatorSelect = {
  id: true,
  icaoCode: true,
  iataCode: true,
  shortName: true,
  fullName: true,
  callsign: true,
} as const;

const userAircraftSelect = {
  aircraft: {
    select: { id: true, registration: true, type: true, livery: true },
  },
  flight: {
    select: {
      id: true,
      flightNumber: true,
      operator: { select: operatorSelect },
      airports: {
        select: {
          airportType: true,
          airport: { select: { id: true, iataCode: true } },
        },
      },
    },
  },
} as const satisfies Prisma.UserAircraftSelect;

type UserAircraftRow = Prisma.UserAircraftGetPayload<{
  select: typeof userAircraftSelect;
}>;

const historyAirportSelect = {
  id: true,
  icaoCode: true,
  iataCode: true,
  name: true,
  location: true,
  city: { select: { id: true, name: true } },
} as const satisfies Prisma.AirportSelect;

const aircraftHistorySelect = {
  aircraft: {
    select: {
      id: true,
      registration: true,
      type: true,
      livery: true,
      isConfirmed: true,
      lastAirportUpdatedAt: true,
      lastAirport: { select: historyAirportSelect },
    },
  },
  flight: {
    select: {
      id: true,
      flightNumber: true,
      status: true,
      isDiversionDeclared: true,
      actualOffBlockTime: true,
      actualOnBlockTime: true,
      operator: {
        select: {
          id: true,
          icaoCode: true,
          iataCode: true,
          shortName: true,
          logoUrl: true,
        },
      },
      airports: {
        where: {
          airportType: {
            in: [AirportType.Departure, AirportType.Destination],
          },
        },
        select: {
          airportType: true,
          airport: { select: historyAirportSelect },
        },
      },
      diversion: { select: { airport: { select: historyAirportSelect } } },
    },
  },
} as const satisfies Prisma.UserAircraftSelect;

type AircraftHistoryRow = Prisma.UserAircraftGetPayload<{
  select: typeof aircraftHistorySelect;
}>;

type HistoryAirportRow = Prisma.AirportGetPayload<{
  select: typeof historyAirportSelect;
}>;

function toHistoryAirport(airport: HistoryAirportRow): MyFlightHistoryAirport {
  return { ...airport, location: airport.location as unknown as Coordinates };
}

function hasLanded(row: AircraftHistoryRow): boolean {
  return (
    row.flight.status === FlightStatus.Closed ||
    row.flight.actualOnBlockTime !== null
  );
}

function landingAirportOf(
  row: AircraftHistoryRow,
  destination: HistoryAirportRow,
): HistoryAirportRow {
  const diversionAirport = row.flight.diversion[0]?.airport;

  return row.flight.isDiversionDeclared && diversionAirport
    ? diversionAirport
    : destination;
}

function toAircraftHistoryLegs(
  row: AircraftHistoryRow,
): MyAircraftHistoryLeg[] {
  const airportOf = (type: AirportType) =>
    row.flight.airports.find((onFlight) => onFlight.airportType === type)
      ?.airport;
  const departure = airportOf(AirportType.Departure);
  const destination = airportOf(AirportType.Destination);
  const airframe = findAirframeByType(row.aircraft.type);

  if (departure === undefined || destination === undefined) return [];

  if (!airframe) {
    throw new AirframeNotFoundError();
  }

  return [
    {
      aircraft: {
        id: row.aircraft.id,
        registration: row.aircraft.registration,
        airframe,
        livery: row.aircraft.livery,
        isConfirmed: row.aircraft.isConfirmed,
        lastAirport: row.aircraft.lastAirport
          ? toHistoryAirport(row.aircraft.lastAirport)
          : null,
        lastAirportUpdatedAt: row.aircraft.lastAirportUpdatedAt,
      },
      operator: row.flight.operator,
      flight: {
        id: row.flight.id,
        flightNumber: row.flight.flightNumber,
        departureAirport: toHistoryAirport(departure),
        destinationAirport: toHistoryAirport(destination),
        landingAirport: hasLanded(row)
          ? toHistoryAirport(landingAirportOf(row, destination))
          : null,
        actualOffBlockTime: row.flight.actualOffBlockTime,
        actualOnBlockTime: row.flight.actualOnBlockTime,
      },
    },
  ];
}

@Injectable()
export class UserAircraftRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    data: Pick<UserAircraft, 'userId' | 'aircraftId' | 'flightId'>,
  ): Promise<void> {
    await this.prisma.userAircraft.create({ data });
  }

  async removeForFlight(flightId: string): Promise<void> {
    await this.prisma.userAircraft.deleteMany({ where: { flightId } });
  }

  async findByUser(userId: string): Promise<UserAircraftEntry[]> {
    const rows = await this.prisma.userAircraft.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: userAircraftSelect,
    });

    return rows.map((row) => this.toModel(row));
  }

  async findHistoryByUser(userId: string): Promise<MyAircraftHistoryEntry[]> {
    const rows = await this.prisma.userAircraft.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      select: aircraftHistorySelect,
    });

    return groupLegsByAircraft(rows.flatMap(toAircraftHistoryLegs));
  }

  private toModel(row: UserAircraftRow): UserAircraftEntry {
    const airframe = findAirframeByType(row.aircraft.type);

    if (!airframe) {
      throw new AirframeNotFoundError();
    }

    const findAirport = (type: AirportType): UserAircraftFlightAirport => {
      const match = row.flight.airports.find(
        (entry) => entry.airportType === type,
      )!.airport;

      return { id: match.id, iataCode: match.iataCode };
    };

    return {
      id: row.aircraft.id,
      registration: row.aircraft.registration,
      airframe,
      livery: row.aircraft.livery,
      operator: row.flight.operator,
      flight: {
        id: row.flight.id,
        flightNumber: row.flight.flightNumber,
        departureAirport: findAirport(AirportType.Departure),
        arrivalAirport: findAirport(AirportType.Destination),
      },
    };
  }
}
