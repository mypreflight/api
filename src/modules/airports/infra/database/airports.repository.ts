import { AirportPosition } from '../../model/airport-notam.model';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../core/provider/prisma/prisma.service';
import { MINUTE_MS } from '../../../../core/utils/date';
import { Airport, Prisma } from 'prisma/client/client';
import {
  AirportIcaoAlreadyExistsError,
  AirportInUseError,
  AirportNotFoundError,
} from '../../model/error/airport.error';
import {
  AirportListFilters,
  CreateAirportRequest,
  UpdateAirportResponse,
} from '../http/request/airport.dto';
import { FlightStatus } from '../../../flights/model/flight.model';
import { Coordinates } from '../../model/airport.model';
import { NearestAirportCandidate } from '../../model/nearest-airport.model';
import { OsmPullFailureReason } from '../../model/osm-pull.model';
import { OsmUpdateClaim } from '../../model/osm-update.model';
import { toAnnualPassengersRow } from '../../model/mapper/annual-passengers.mapper';

export type WeatherAirport = { airportId: string; icaoCode: string };

const ACTIVE_FLIGHT_STATUSES: FlightStatus[] = [
  FlightStatus.CheckedIn,
  FlightStatus.BoardingStarted,
  FlightStatus.BoardingFinished,
  FlightStatus.TaxiingOut,
  FlightStatus.InCruise,
  FlightStatus.TaxiingIn,
];

const selectAirportWithoutOutline = {
  id: true,
  icaoCode: true,
  iataCode: true,
  city: { select: { id: true, name: true } },
  name: true,
  country: true,
  timezone: true,
  location: true,
  continent: true,
  dataQuality: true,
  aerodromeType: true,
  annualPassengers: true,
  annualPassengersYear: true,
  annualPassengersSource: true,
  awaitsOsmUpdate: true,
  osmUpdateAttemptedAt: true,
  osmUpdateFailure: true,
  lastDataUpdate: true,
} as const satisfies Prisma.AirportSelect;

const selectAirport = {
  ...selectAirportWithoutOutline,
  shape: true,
} as const satisfies Prisma.AirportSelect;

const selectAirportMarker = {
  id: true,
  icaoCode: true,
  iataCode: true,
  name: true,
  city: { select: { id: true, name: true } },
  country: true,
  timezone: true,
  location: true,
  dataQuality: true,
  aerodromeType: true,
  annualPassengers: true,
  annualPassengersYear: true,
  annualPassengersSource: true,
} as const satisfies Prisma.AirportSelect;

export type AirportMarkerView = Prisma.AirportGetPayload<{
  select: typeof selectAirportMarker;
}>;

export type AirportWithoutOutlineView = Prisma.AirportGetPayload<{
  select: typeof selectAirportWithoutOutline;
}>;

export type AirportView = Prisma.AirportGetPayload<{
  select: typeof selectAirport;
}>;

type OsmUpdateClaimRow = {
  id: string;
  icaoCode: string;
  osmUpdateAttempts: number;
};

function toClaim(rows: OsmUpdateClaimRow[]): OsmUpdateClaim | null {
  const [row] = rows;

  if (!row) {
    return null;
  }

  return {
    airportId: row.id,
    icaoCode: row.icaoCode,
    attempt: row.osmUpdateAttempts,
  };
}

@Injectable()
export class AirportsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    airportId: string,
    data: CreateAirportRequest,
    cityId: string,
    awaitsOsmUpdate: boolean,
  ): Promise<AirportView> {
    const airport = await this.findOneBy({ icaoCode: data.icaoCode });

    if (airport) {
      throw new AirportIcaoAlreadyExistsError();
    }

    return this.prisma.airport.create({
      data: {
        id: airportId,
        icaoCode: data.icaoCode,
        iataCode: data.iataCode,
        name: data.name,
        cityId,
        country: data.country,
        timezone: data.timezone,
        continent: data.continent,
        dataQuality: data.dataQuality,
        aerodromeType: data.aerodromeType,
        ...toAnnualPassengersRow(data.annualPassengers),
        location: data.location as unknown as Prisma.JsonObject,
        shape:
          data.shape == null
            ? Prisma.DbNull
            : (data.shape as unknown as Prisma.InputJsonValue),
        awaitsOsmUpdate,
      },
      select: selectAirport,
    });
  }

  /**
   * Takes the airport that has waited longest for its OpenStreetMap import and
   * that no attempt holds, and starts its next attempt: an attempt holds the
   * airport for `holdSeconds`, so the next one starts no sooner than that.
   */
  async claimNextOsmUpdate(
    holdSeconds: number,
  ): Promise<OsmUpdateClaim | null> {
    const rows = await this.prisma.$queryRaw<OsmUpdateClaimRow[]>`
      UPDATE "airport"
      SET "osmUpdateAttemptedAt" = now(),
          "osmUpdateAttempts" = "osmUpdateAttempts" + 1
      WHERE "id" = (
        SELECT "id" FROM "airport"
        WHERE "awaitsOsmUpdate"
          AND ("osmUpdateAttemptedAt" IS NULL
            OR "osmUpdateAttemptedAt" <= now() - make_interval(secs => ${holdSeconds}))
        ORDER BY "osmUpdateAttemptedAt" ASC NULLS FIRST, "icaoCode" ASC
        LIMIT 1
        FOR UPDATE SKIP LOCKED
      )
        AND "awaitsOsmUpdate"
        AND ("osmUpdateAttemptedAt" IS NULL
          OR "osmUpdateAttemptedAt" <= now() - make_interval(secs => ${holdSeconds}))
      RETURNING "id", "icaoCode", "osmUpdateAttempts"
    `;

    return toClaim(rows);
  }

  /** Starts the next attempt for one airport, under the same conditions. */
  async claimOsmUpdate(
    airportId: string,
    holdSeconds: number,
  ): Promise<OsmUpdateClaim | null> {
    const rows = await this.prisma.$queryRaw<OsmUpdateClaimRow[]>`
      UPDATE "airport"
      SET "osmUpdateAttemptedAt" = now(),
          "osmUpdateAttempts" = "osmUpdateAttempts" + 1
      WHERE "id" = ${airportId}::uuid
        AND "awaitsOsmUpdate"
        AND ("osmUpdateAttemptedAt" IS NULL
          OR "osmUpdateAttemptedAt" <= now() - make_interval(secs => ${holdSeconds}))
      RETURNING "id", "icaoCode", "osmUpdateAttempts"
    `;

    return toClaim(rows);
  }

  /** No import awaited and no failure on record. */
  async finishOsmUpdate(airportId: string): Promise<void> {
    await this.prisma.airport.updateMany({
      where: { id: airportId },
      data: {
        awaitsOsmUpdate: false,
        osmUpdateAttempts: 0,
        osmUpdateAttemptedAt: null,
        osmUpdateFailure: null,
      },
    });
  }

  /**
   * Records why the attempt failed, keeping its start as the failure's time.
   * An import Operations settled meanwhile, by applying OpenStreetMap data
   * themselves, stays settled.
   */
  async recordOsmUpdateFailure(
    airportId: string,
    reason: OsmPullFailureReason,
    awaitsAnother: boolean,
  ): Promise<void> {
    await this.prisma.airport.updateMany({
      where: { id: airportId, awaitsOsmUpdate: true },
      data: { awaitsOsmUpdate: awaitsAnother, osmUpdateFailure: reason },
    });
  }

  /** Without outlines: together they are about 97% of the airports' size. */
  async findAll(
    filters: AirportListFilters,
  ): Promise<AirportWithoutOutlineView[]> {
    return this.prisma.airport.findMany({
      where: {
        continent: filters.continent,
        dataQuality: filters.dataQuality,
      },
      select: selectAirportWithoutOutline,
    });
  }

  async findAllByIds(ids: string[]): Promise<AirportView[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.prisma.airport.findMany({
      where: { id: { in: ids } },
      select: selectAirport,
    });
  }

  async findMarkers(): Promise<AirportMarkerView[]> {
    return this.prisma.airport.findMany({
      select: selectAirportMarker,
      orderBy: { icaoCode: 'asc' },
    });
  }

  async findLocations(): Promise<NearestAirportCandidate[]> {
    const airports = await this.prisma.airport.findMany({
      select: { id: true, icaoCode: true, location: true },
    });

    return airports.map((airport) => ({
      ...airport,
      location: airport.location as unknown as Coordinates,
    }));
  }

  async findById(id: string): Promise<AirportView> {
    const airport = await this.findOneBy({ id });

    if (!airport) {
      throw new AirportNotFoundError();
    }

    return airport;
  }

  async update(
    id: string,
    data: UpdateAirportResponse,
    cityId?: string,
  ): Promise<AirportView> {
    const airport = await this.findOneBy({ id });

    if (!airport) {
      throw new AirportNotFoundError();
    }

    return this.prisma.airport.update({
      where: { id },
      data: {
        icaoCode: data.icaoCode,
        iataCode: data.iataCode,
        name: data.name,
        cityId,
        country: data.country,
        timezone: data.timezone,
        continent: data.continent,
        dataQuality: data.dataQuality,
        aerodromeType: data.aerodromeType,
        ...toAnnualPassengersRow(data.annualPassengers),
        location: data.location as unknown as Prisma.JsonObject,
        shape:
          data.shape === undefined
            ? undefined
            : data.shape === null
              ? Prisma.DbNull
              : (data.shape as unknown as Prisma.InputJsonValue),
      },
      select: selectAirport,
    });
  }

  async remove(id: string): Promise<void> {
    const airport = await this.findOneBy({ id });

    if (!airport) {
      throw new AirportNotFoundError();
    }

    const connectedAirports = await this.prisma.airportsOnFlights.count({
      where: { airportId: id },
    });

    if (connectedAirports > 0) {
      throw new AirportInUseError();
    }

    await this.prisma.airport.delete({ where: { id } });
  }

  public async findOneBy(
    criteria: Partial<Record<keyof Airport, any>>,
  ): Promise<AirportView | null> {
    return this.prisma.airport.findFirst({
      where: criteria,
      select: selectAirport,
    });
  }

  async exists(airportId: string): Promise<boolean> {
    const count = await this.prisma.airport.count({
      where: { id: airportId },
    });

    return count > 0;
  }

  async findIdsByIcaoCodes(icaoCodes: string[]): Promise<Map<string, string>> {
    if (icaoCodes.length === 0) {
      return new Map();
    }

    const airports = await this.prisma.airport.findMany({
      where: { icaoCode: { in: icaoCodes } },
      select: { id: true, icaoCode: true },
    });

    return new Map(airports.map((airport) => [airport.icaoCode, airport.id]));
  }

  /** Every airport that carries a real ICAO code. */
  async findPosition(airportId: string): Promise<AirportPosition | null> {
    const airport = await this.prisma.airport.findUnique({
      where: { id: airportId },
      select: { location: true },
    });

    return airport === null
      ? null
      : (airport.location as unknown as AirportPosition);
  }

  async listMonitored(): Promise<WeatherAirport[]> {
    const airports = await this.prisma.airport.findMany({
      where: { monitorWeather: true },
      select: { id: true, icaoCode: true },
    });

    return airports.map((airport) => ({
      airportId: airport.id,
      icaoCode: airport.icaoCode,
    }));
  }

  async getIcaoCodes(airportIds: string[]): Promise<WeatherAirport[]> {
    const airports = await this.prisma.airport.findMany({
      where: { id: { in: airportIds } },
      select: { id: true, icaoCode: true },
    });

    return airports.map((airport) => ({
      airportId: airport.id,
      icaoCode: airport.icaoCode,
    }));
  }

  /**
   * Whether the weather of an airport nobody monitors may be asked for now:
   * once per `holdMs` for one airport, and at most `perMinute` airports a
   * minute together. The try is what counts, because an airport may have no
   * weather to store.
   */
  async claimWeatherRequest(
    airportId: string,
    holdMs: number,
    perMinute: number,
  ): Promise<boolean> {
    const now = Date.now();
    const lately = await this.prisma.airport.count({
      where: { weatherRequestedAt: { gt: new Date(now - MINUTE_MS) } },
    });

    if (lately >= perMinute) {
      return false;
    }

    const { count } = await this.prisma.airport.updateMany({
      where: {
        id: airportId,
        monitorWeather: false,
        OR: [
          { weatherRequestedAt: null },
          { weatherRequestedAt: { lte: new Date(now - holdMs) } },
        ],
      },
      data: { weatherRequestedAt: new Date(now) },
    });

    return count > 0;
  }

  async startMonitoring(airportIds: string[]): Promise<void> {
    await this.prisma.airport.updateMany({
      where: { id: { in: airportIds } },
      data: { monitorWeather: true },
    });
  }

  async stopMonitoring(airportIds: string[]): Promise<void> {
    if (airportIds.length === 0) {
      return;
    }

    const stillReferenced = await this.prisma.airportsOnFlights.findMany({
      where: {
        airportId: { in: airportIds },
        flight: { status: { in: ACTIVE_FLIGHT_STATUSES } },
      },
      select: { airportId: true },
    });

    const keep = new Set(stillReferenced.map((row) => row.airportId));
    const toStop = airportIds.filter((id) => !keep.has(id));

    await this.prisma.airport.updateMany({
      where: { id: { in: toStop } },
      data: { monitorWeather: false },
    });
  }
}
