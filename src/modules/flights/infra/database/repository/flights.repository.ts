import { Injectable } from '@nestjs/common';
import {
  AlternateAirportsReplacement,
  FlightListOrder,
  FlightListSort,
  FlightOfpDetails,
  FlightPathElement,
  FlightPhase,
  FlightServiceType,
  FlightSource,
  FlightStatus,
  FlightTracking,
} from '../../../model/flight.model';
import { PlanIdentityChange } from '../../../model/flight-plan-revision.model';
import { Flight } from '../../../model/aggregate/flight.aggregate';
import { NewFlightCancellation } from '../../../model/flight-cancellation.model';
import { inPhase, matchingFlights } from './flight-list.mapper';
import { copyFlightAsReplacement } from './flight-replacement.copy';
import { isOperationsUser } from './flight-planner.mapper';
import { statusesWithin } from '../../../model/policy/lifecycle.policy';
import {
  ARRIVED,
  LIVE_TRACKED,
} from '../../../model/policy/live-position.policy';
import {
  LiveFlightCandidate,
  RecentFlight,
} from '../../../model/live-flight.model';
import { trimCallsign } from '../../../model/mapper/callsign.mapper';
import {
  NOT_BOARDED,
  NOT_ON_BLOCK,
  UNCLOSED,
  UNFINISHED,
} from '../../../model/policy/abandoned-flight.policy';
import { AbandonedFlights } from '../../../model/abandoned-flight.model';
import { FlightSnapshot } from '../../../model/flight.model';
import {
  flightAggregateFields,
  toFlightChanges,
  toFlightSnapshot,
} from './flight-aggregate.mapper';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import { FlightEventType } from '../../../../../core/domain/events/dto/flight.events';
import { AircraftCabinLayout } from '../../../../aircraft/model/cabin-layout.model';
import { toAircraftCabinLayout } from '../../../../aircraft/model/mapper/cabin-layout-assignment.mapper';
import {
  AlternateAirportRequest,
  CreateFlightRequest,
  FlightDto,
} from '../../http/request/flight.dto';
import {
  FlightAirport,
  FlightListCriteria,
} from '../../http/request/flight-list-v2.dto';
import { FullTimesheet } from '../../../model/timesheet.model';
import {
  toTimesheetData,
  withTimesheet,
} from '../../../model/mapper/timesheet.mapper';
import {
  TIMESHEET_COLUMN_NAMES,
  TimesheetColumn,
} from '../../../model/timesheet.model';
import {
  AdsbFlightTrack,
  AdsbPositionReportApiInput,
  deduplicatePositionReports,
  transformPositionReport,
} from '../../../../../core/provider/adsb/type/adsb.types';
import {
  AlternateAirportNotFoundError,
  DepartureAirportNotFoundError,
  DestinationAirportNotFoundError,
  FlightChangedConcurrentlyError,
  FlightDoesNotExistError,
  FlightOfpNotFoundError,
} from '../../../model/error/flight.error';
import {
  Continent,
  OceanicRouting,
  Prisma,
  TrackDirection,
} from '../../../../../../prisma/client/client';
import { Airframe } from '../../../../airframes/model/airframe.model';
import { findAirframeByType } from '../../../../airframes/data/airframes';
import { AirframeNotFoundError } from '../../../../airframes/model/error/airframe.error';
import {
  AirportType,
  Coordinates,
} from '../../../../airports/model/airport.model';
import { OutlinePoint } from '../../../model/path-outline.model';
import {
  MyFlightHistoryAirport,
  MyFlightHistoryEntry,
} from '../../../model/my-flight-history.model';
import { outlinePath } from '../../../model/calculation/path-outline.calculation';
import {
  EtopsPointKind,
  EtopsSnapshot,
  StoredEtopsSnapshot,
} from '../../../model/etops.model';
import {
  PlannedRoute,
  PlannedRouteWindLevel,
} from '../../../model/planned-route.model';
import {
  FlightOceanicCrossing,
  OceanicSnapshot,
  OceanicTrackFixSnapshot,
  OceanicRouting as Routing,
  TrackDirection as Direction,
} from '../../../model/oceanic.model';

const timesheetFields = Object.fromEntries(
  TIMESHEET_COLUMN_NAMES.map((column) => [column, true]),
) as Record<TimesheetColumn, true>;

export const flightWithAircraftAndAirportsFields = {
  id: true,
  flightNumber: true,
  callsign: true,
  atcCallsign: true,
  isEtops: true,
  status: true,
  ...timesheetFields,
  captainId: true,
  source: true,
  tracking: true,
  serviceType: true,
  createdAt: true,
  departureParkingPositionId: true,
  departureRunwayId: true,
  arrivalParkingPositionId: true,
  arrivalRunwayId: true,
  isEmergencyDeclared: true,
  isDiversionDeclared: true,
  isPathAvailable: true,
  actualFuelBurned: true,
  delayRequest: { select: { id: true } },
  createdBy: { select: { role: true } },
  operator: {
    select: {
      id: true,
      icaoCode: true,
      iataCode: true,
      shortName: true,
      fullName: true,
      callsign: true,
    },
  },
  aircraft: {
    select: {
      id: true,
      type: true,
      registration: true,
      selcal: true,
      livery: true,
      operator: {
        select: {
          id: true,
          icaoCode: true,
          iataCode: true,
          shortName: true,
          fullName: true,
          callsign: true,
        },
      },
      layout: {
        select: {
          id: true,
          airlineIata: true,
          aircraftIata: true,
          variant: true,
          retiredAt: true,
          versions: {
            select: { revision: true },
            orderBy: { revision: 'desc' },
            take: 1,
          },
        },
      },
    },
  },
  airports: {
    orderBy: [{ airportType: 'asc' }, { airport: { icaoCode: 'asc' } }],
    select: {
      airportType: true,
      airport: {
        select: {
          id: true,
          icaoCode: true,
          iataCode: true,
          city: { select: { id: true, name: true } },
          name: true,
          country: true,
          timezone: true,
          continent: true,
          dataQuality: true,
          location: true,
          shape: true,
        },
      },
    },
  },
} as const satisfies Prisma.FlightSelect;

const flightAirportFields = {
  id: true,
  icaoCode: true,
  iataCode: true,
  name: true,
  city: { select: { id: true, name: true } },
} as const satisfies Prisma.AirportSelect;

const flightHistoryFields = {
  id: true,
  flightNumber: true,
  status: true,
  ...timesheetFields,
  airports: {
    select: {
      airportType: true,
      airport: { select: { id: true, name: true, iataCode: true } },
    },
  },
} as const satisfies Prisma.FlightSelect;

const myFlightHistoryAirportFields = {
  id: true,
  icaoCode: true,
  iataCode: true,
  name: true,
  location: true,
  city: { select: { id: true, name: true } },
} as const satisfies Prisma.AirportSelect;

const myFlightHistoryFields = {
  id: true,
  flightNumber: true,
  actualOffBlockTime: true,
  actualOnBlockTime: true,
  pathOutline: true,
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
      airportType: { in: [AirportType.Departure, AirportType.Destination] },
    },
    select: {
      airportType: true,
      airport: { select: myFlightHistoryAirportFields },
    },
  },
} as const satisfies Prisma.FlightSelect;

type MyFlightHistoryRow = Prisma.FlightGetPayload<{
  select: typeof myFlightHistoryFields;
}>;

type MyFlightHistoryAirportRow = Prisma.AirportGetPayload<{
  select: typeof myFlightHistoryAirportFields;
}>;

function toMyFlightHistoryAirport(
  airport: MyFlightHistoryAirportRow,
): MyFlightHistoryAirport {
  return {
    ...airport,
    location: airport.location as unknown as Coordinates,
  };
}

// A flight always has its departure and destination, so a row without either is left out rather than drawn at 0°, 0°
function toMyFlightHistoryEntries(
  row: MyFlightHistoryRow,
): MyFlightHistoryEntry[] {
  const airportOf = (type: AirportType) =>
    row.airports.find((airportOnFlight) => airportOnFlight.airportType === type)
      ?.airport;
  const departure = airportOf(AirportType.Departure);
  const destination = airportOf(AirportType.Destination);
  const path = row.pathOutline as unknown as OutlinePoint[] | null;

  if (departure === undefined || destination === undefined) return [];

  return [
    {
      id: row.id,
      flightNumber: row.flightNumber,
      operator: row.operator,
      departureAirport: toMyFlightHistoryAirport(departure),
      destinationAirport: toMyFlightHistoryAirport(destination),
      actualOffBlockTime: row.actualOffBlockTime,
      actualOnBlockTime: row.actualOnBlockTime,
      path: path !== null && path.length > 1 ? path : null,
    },
  ];
}

export type FlightHistoryRow = Omit<
  Prisma.FlightGetPayload<{ select: typeof flightHistoryFields }>,
  TimesheetColumn
> & { timesheet: FullTimesheet };

export type FlightHistoryPage = {
  flights: FlightHistoryRow[];
  totalCount: number;
};

const flightOfp = {
  ofpContent: true,
  ofpDocumentUrl: true,
  runwayAnalysis: true,
} as const satisfies Prisma.FlightSelect;

const flightIdAndCallsign = {
  id: true,
  callsign: true,
} as const satisfies Prisma.FlightSelect;

const flightCallsignAndStatus = {
  callsign: true,
  status: true,
} as const satisfies Prisma.FlightSelect;

const liveFlightCandidateFields = {
  id: true,
  flightNumber: true,
  callsign: true,
  status: true,
  serviceType: true,
  operator: {
    select: { icaoCode: true, iataCode: true, shortName: true },
  },
  aircraft: { select: { registration: true } },
  airports: {
    where: {
      airportType: { in: [AirportType.Departure, AirportType.Destination] },
    },
    select: {
      airportType: true,
      airport: { select: { icaoCode: true } },
    },
  },
} as const satisfies Prisma.FlightSelect;

type LiveFlightCandidateRow = Prisma.FlightGetPayload<{
  select: typeof liveFlightCandidateFields;
}>;

function toLiveFlightCandidates(
  row: LiveFlightCandidateRow,
): LiveFlightCandidate[] {
  const departure = row.airports.find(
    (entry) => entry.airportType === AirportType.Departure,
  );
  const destination = row.airports.find(
    (entry) => entry.airportType === AirportType.Destination,
  );

  if (departure === undefined || destination === undefined) {
    return [];
  }

  return [
    {
      id: row.id,
      flightNumber: row.flightNumber,
      callsign: trimCallsign(row.callsign),
      status: row.status as FlightStatus,
      serviceType: row.serviceType as FlightServiceType,
      operator: row.operator,
      registration: row.aircraft.registration,
      departure: departure.airport.icaoCode,
      destination: destination.airport.icaoCode,
    },
  ];
}

const recentFlightFields = {
  id: true,
  flightNumber: true,
  actualOnBlockTime: true,
  isDiversionDeclared: true,
  operator: {
    select: { icaoCode: true, iataCode: true, shortName: true },
  },
  airports: {
    where: {
      airportType: { in: [AirportType.Departure, AirportType.Destination] },
    },
    select: {
      airportType: true,
      airport: { select: { icaoCode: true } },
    },
  },
  diversion: { select: { airport: { select: { icaoCode: true } } } },
} as const satisfies Prisma.FlightSelect;

type RecentFlightRow = Prisma.FlightGetPayload<{
  select: typeof recentFlightFields;
}>;

function toRecentFlights(row: RecentFlightRow): RecentFlight[] {
  const departure = row.airports.find(
    (entry) => entry.airportType === AirportType.Departure,
  );
  const destination = row.airports.find(
    (entry) => entry.airportType === AirportType.Destination,
  );

  if (
    departure === undefined ||
    destination === undefined ||
    row.actualOnBlockTime === null
  ) {
    return [];
  }

  return [
    {
      id: row.id,
      flightNumber: row.flightNumber,
      operator: row.operator,
      departure: departure.airport.icaoCode,
      destination: destination.airport.icaoCode,
      diversion: row.isDiversionDeclared
        ? (row.diversion[0]?.airport.icaoCode ?? null)
        : null,
      onBlockTime: row.actualOnBlockTime,
    },
  ];
}

const repositionFlightFields = {
  source: true,
  greatCircleDistance: true,
  airports: {
    select: {
      airportType: true,
      airport: { select: { id: true, location: true } },
    },
  },
} as const satisfies Prisma.FlightSelect;

const flightCompletionStatsFields = {
  captainId: true,
  completedAt: true,
  greatCircleDistance: true,
  totalFuelBurned: true,
} as const satisfies Prisma.FlightSelect;

type RepositionAirport = {
  id: string;
  location: { latitude: number; longitude: number };
};

export type RepositionFlightData = {
  source: Prisma.FlightGetPayload<{
    select: typeof repositionFlightFields;
  }>['source'];
  greatCircleDistance: number;
  departure: RepositionAirport;
  destination: RepositionAirport;
};

export type FlightCompletionStats = {
  captainId: string | null;
  completedAt: Date | null;
  greatCircleDistance: number;
  totalFuelBurned: number;
};

export type CaptainFlightFact = {
  flightId: string;
  completedAt: Date;
  greatCircleDistance: number;
  fuelBurned: number;
  airborneMinutes: number | null;
  blockMinutes: number | null;
  aircraftType: string;
  operatorId: string;
  airports: {
    airportId: string;
    icaoCode: string;
    country: string;
    continent: Continent;
  }[];
};

type FlightWithRawAircraft = Prisma.FlightGetPayload<{
  select: typeof flightWithAircraftAndAirportsFields;
}>;

type RawAircraft = FlightWithRawAircraft['aircraft'];
type AircraftWithAirframe = Omit<RawAircraft, 'type' | 'layout'> & {
  airframe: Airframe;
  cabinLayout: AircraftCabinLayout | null;
};

export type FlightWithAircraftAndAirports = Omit<
  FlightWithRawAircraft,
  'aircraft'
> & { aircraft: AircraftWithAirframe };

export type ManifestPin = {
  aircraftId: string;
  operatorId: string;
  cabinLayout: string | null;
  cabinLayoutRevision: number | null;
  manifestRegeneratedAt: Date | null;
  manifestRevision: number;
  captainId: string | null;
  greatCircleDistance: number;
};

export type FlightIdAndCallsign = Prisma.FlightGetPayload<{
  select: typeof flightIdAndCallsign;
}>;

export type FlightCallsignAndStatus = {
  callsign: string;
  status: FlightStatus;
};

export type DerivedFlightStatus = {
  isFlightDiverted: boolean;
  isEmergencyDeclared: boolean;
  hasFlightPath: boolean;
  isOffBlockDelayed: boolean;
  isPlannedByOperations: boolean;
};

export type FlightResponse = Omit<
  FlightWithAircraftAndAirports,
  | 'isDiversionDeclared'
  | 'isPathAvailable'
  | 'delayRequest'
  | 'createdBy'
  | TimesheetColumn
> & { timesheet: FullTimesheet } & DerivedFlightStatus;

type TimesheetSort = Exclude<FlightListSort, FlightListSort.CreatedAt>;

function expandAircraftAirframe(aircraft: RawAircraft): AircraftWithAirframe {
  const airframe = findAirframeByType(aircraft.type);

  if (!airframe) {
    throw new AirframeNotFoundError();
  }

  return {
    id: aircraft.id,
    airframe,
    registration: aircraft.registration,
    selcal: aircraft.selcal,
    livery: aircraft.livery,
    operator: aircraft.operator,
    cabinLayout: toAircraftCabinLayout(
      aircraft.layout,
      aircraft.operator?.iataCode ?? null,
      airframe.iataType,
    ),
  };
}

function toFlightResponse({
  isDiversionDeclared,
  isPathAvailable,
  delayRequest,
  createdBy,
  ...rest
}: FlightWithRawAircraft): FlightResponse {
  return {
    ...withTimesheet(rest),
    aircraft: expandAircraftAirframe(rest.aircraft),
    isFlightDiverted: isDiversionDeclared,
    hasFlightPath: isPathAvailable,
    isOffBlockDelayed: delayRequest !== null,
    isPlannedByOperations: isOperationsUser(createdBy),
  };
}

function timesheetOrder(
  sort: TimesheetSort,
  direction: Prisma.SortOrder,
): Prisma.FlightOrderByWithRelationInput[] {
  const time = { sort: direction, nulls: 'last' } as const;

  return [
    sort === FlightListSort.ScheduledOffBlockTime
      ? { scheduledOffBlockTime: time }
      : { actualOnBlockTime: time },
    { createdAt: 'desc' },
    { id: 'asc' },
  ];
}

type FlightsWithCount = {
  flights: FlightResponse[];
  totalCount: number;
};

@Injectable()
export class FlightsRepository {
  private readonly loaded = new WeakMap<Flight, FlightSnapshot>();

  constructor(private readonly prisma: PrismaService) {}

  async load(id: string): Promise<Flight> {
    const row = await this.prisma.flight.findUnique({
      where: { id },
      select: flightAggregateFields,
    });

    if (!row) {
      throw new FlightDoesNotExistError();
    }

    const flight = Flight.restore(toFlightSnapshot(row));
    this.loaded.set(flight, flight.snapshot());

    return flight;
  }

  async save(flight: Flight): Promise<void> {
    const loaded = this.loaded.get(flight);

    if (!loaded) {
      throw new Error(`Flight ${flight.id} was not loaded by this repository.`);
    }

    const current = flight.snapshot();
    const changes = toFlightChanges(loaded, current);

    if (Object.keys(changes).length === 0) {
      return;
    }

    const { count } = await this.prisma.flight.updateMany({
      where: {
        id: flight.id,
        status: loaded.status,
        captainId: loaded.captainId,
      },
      data: changes,
    });

    if (count === 0) {
      throw new FlightChangedConcurrentlyError();
    }

    this.loaded.set(flight, current);
  }

  async saveAutomaticClose(flight: Flight): Promise<void> {
    const loaded = this.loaded.get(flight);

    if (!loaded) {
      throw new Error(`Flight ${flight.id} was not loaded by this repository.`);
    }

    const current = flight.snapshot();
    const changes = toFlightChanges(loaded, current);

    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.flight.updateMany({
        where: { id: flight.id, status: loaded.status },
        data: { ...changes, isEmergencyDeclared: false },
      });

      if (count === 0) {
        throw new FlightChangedConcurrentlyError();
      }

      await tx.emergencyDeclaration.updateMany({
        where: { flightId: flight.id, resolvedAt: null },
        data: { resolvedAt: new Date(), resolvedBy: null },
      });
    });

    this.loaded.set(flight, current);
  }

  async cancel(
    flight: Flight,
    cancellation: NewFlightCancellation,
  ): Promise<void> {
    const loaded = this.loaded.get(flight);

    if (!loaded) {
      throw new Error(`Flight ${flight.id} was not loaded by this repository.`);
    }

    const current = flight.snapshot();
    const changes = toFlightChanges(loaded, current);
    const { replacementFlightId, cancellerId } = cancellation;

    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.flight.updateMany({
        where: { id: flight.id, status: loaded.status },
        data: { ...changes, isEmergencyDeclared: false },
      });

      if (count === 0) {
        throw new FlightChangedConcurrentlyError();
      }

      if (replacementFlightId) {
        await copyFlightAsReplacement(tx, flight.id, replacementFlightId);
      }

      await tx.flightCancellation.create({
        data: { flightId: flight.id, ...cancellation },
      });
      await tx.delayRequest.deleteMany({ where: { flightId: flight.id } });
      await tx.emergencyDeclaration.updateMany({
        where: { flightId: flight.id, resolvedAt: null },
        data: { resolvedAt: new Date(), resolvedBy: cancellerId },
      });
    });

    this.loaded.set(flight, current);
  }

  async create(
    flightId: string,
    flightData: CreateFlightRequest,
    createdById: string,
  ): Promise<void> {
    if (!(await this.airportExist(flightData.departureAirportId))) {
      throw new DepartureAirportNotFoundError();
    }

    if (!(await this.airportExist(flightData.destinationAirportId))) {
      throw new DestinationAirportNotFoundError();
    }

    const alternateAirports = flightData.alternateAirports ?? [];

    for (const alternate of alternateAirports) {
      if (!(await this.airportExist(alternate.airportId))) {
        throw new AlternateAirportNotFoundError();
      }
    }

    await this.prisma.flight.create({
      data: {
        id: flightId,
        createdById,
        flightNumber: flightData.flightNumber,
        callsign: flightData.callsign,
        atcCallsign: flightData.atcCallsign,
        aircraftId: flightData.aircraftId,
        isEtops: flightData.isEtops,
        operatorId: flightData.operatorId,
        tracking: flightData.tracking,
        serviceType: flightData.serviceType,
        status: FlightStatus.Created,
        ...toTimesheetData(flightData.timesheet),
      },
    });

    const airportRows = [
      {
        airportId: flightData.departureAirportId,
        flightId,
        airportType: AirportType.Departure,
      },
      {
        airportId: flightData.destinationAirportId,
        flightId,
        airportType: AirportType.Destination,
      },
      ...alternateAirports.map((alternate) => ({
        airportId: alternate.airportId,
        flightId,
        airportType: alternate.type,
      })),
    ];

    // Departure and destination are listed first so that, on a composite-key
    // collision (an alternate that equals the origin/destination, or a repeated
    // alternate), skipDuplicates keeps the primary airport type.
    await this.prisma.airportsOnFlights.createMany({
      data: airportRows,
      skipDuplicates: true,
    });
  }

  async findOneBy(
    criteria: Partial<Record<keyof FlightDto, any>>,
  ): Promise<FlightResponse | null> {
    const flight = await this.prisma.flight.findFirst({
      where: criteria,
      select: flightWithAircraftAndAirportsFields,
    });

    return flight ? toFlightResponse(flight) : null;
  }

  async getFlightTracking(id: string): Promise<FlightTracking | undefined> {
    const flight = await this.prisma.flight.findUnique({
      select: { tracking: true },
      where: { id },
    });

    return flight?.tracking as FlightTracking | undefined;
  }

  async getFlightPath(flightId: string): Promise<FlightPathElement[]> {
    const data = await this.prisma.flight.findUnique({
      where: { id: flightId },
      select: { positionReports: true },
    });

    if (!data) {
      throw new FlightDoesNotExistError();
    }

    const positionReports =
      data.positionReports as unknown as AdsbPositionReportApiInput[];

    return positionReports.map(transformPositionReport);
  }

  async findClosedIdsWithoutPathOutline(captainId: string): Promise<string[]> {
    const flights = await this.prisma.flight.findMany({
      where: {
        captainId,
        status: FlightStatus.Closed,
        isPathAvailable: true,
        pathOutline: { equals: Prisma.DbNull },
      },
      select: { id: true },
    });

    return flights.map((flight) => flight.id);
  }

  async savePathOutline(
    flightId: string,
    outline: OutlinePoint[],
  ): Promise<void> {
    await this.prisma.flight.update({
      where: { id: flightId },
      data: { pathOutline: outline },
    });
  }

  async findMyFlightHistory(
    captainId: string,
  ): Promise<MyFlightHistoryEntry[]> {
    const flights = await this.prisma.flight.findMany({
      where: { captainId, status: FlightStatus.Closed },
      select: myFlightHistoryFields,
      orderBy: [
        { actualOffBlockTime: { sort: 'desc', nulls: 'last' } },
        { createdAt: 'desc' },
        { id: 'asc' },
      ],
    });

    return flights.flatMap(toMyFlightHistoryEntries);
  }

  async getOfpByFlightId(id: string): Promise<FlightOfpDetails> {
    const data = await this.prisma.flight.findUnique({
      where: {
        id,
        ofpDocumentUrl: { not: null },
        ofpContent: { not: null },
        runwayAnalysis: { not: null },
      },
      select: flightOfp,
    });

    if (!data) {
      throw new FlightOfpNotFoundError();
    }

    return data as FlightOfpDetails;
  }

  async findById(id: string): Promise<FlightResponse> {
    const flight = await this.findOneBy({ id });
    if (!flight) {
      throw new Error(`Flight with id ${id} not found.`);
    }

    return flight;
  }

  async findAllTrackable(): Promise<FlightIdAndCallsign[]> {
    const trackableStatuses = [
      FlightStatus.TaxiingOut,
      FlightStatus.InCruise,
      FlightStatus.TaxiingIn,
    ];

    return this.prisma.flight.findMany({
      where: { status: { in: trackableStatuses } },
      select: flightIdAndCallsign,
    });
  }

  async findAwaitingFirstPosition(): Promise<FlightIdAndCallsign[]> {
    const preDepartureStatuses = [
      FlightStatus.CheckedIn,
      FlightStatus.BoardingStarted,
      FlightStatus.BoardingFinished,
    ];

    return this.prisma.flight.findMany({
      where: {
        status: { in: preDepartureStatuses },
        isPathAvailable: false,
      },
      select: flightIdAndCallsign,
    });
  }

  async findCallsignAndStatus(
    id: string,
  ): Promise<FlightCallsignAndStatus | null> {
    const flight = await this.prisma.flight.findUnique({
      where: { id },
      select: flightCallsignAndStatus,
    });

    return flight
      ? { callsign: flight.callsign, status: flight.status as FlightStatus }
      : null;
  }

  async findLiveCandidates(): Promise<LiveFlightCandidate[]> {
    const flights = await this.prisma.flight.findMany({
      where: {
        status: { in: LIVE_TRACKED },
        tracking: FlightTracking.Public,
        isPathAvailable: true,
      },
      select: liveFlightCandidateFields,
      orderBy: [{ flightNumber: 'asc' }, { id: 'asc' }],
    });

    return flights.flatMap(toLiveFlightCandidates);
  }

  async findRecentArrivals(count: number): Promise<RecentFlight[]> {
    const flights = await this.prisma.flight.findMany({
      where: {
        status: { in: ARRIVED },
        tracking: FlightTracking.Public,
        isPathAvailable: true,
        actualOnBlockTime: { not: null },
      },
      select: recentFlightFields,
      orderBy: [
        { actualOnBlockTime: 'desc' },
        { flightNumber: 'asc' },
        { id: 'asc' },
      ],
      take: count,
    });

    return flights.flatMap(toRecentFlights);
  }

  async findAwaitingOffBlock(): Promise<FlightIdAndCallsign[]> {
    return this.prisma.flight.findMany({
      where: {
        status: FlightStatus.BoardingFinished,
        isPathAvailable: true,
      },
      select: flightIdAndCallsign,
    });
  }

  async findAll(
    filters?: FlightListCriteria,
    onlyPublic?: boolean,
    captainId?: string | null,
  ): Promise<FlightsWithCount> {
    const where: Prisma.FlightWhereInput = filters
      ? matchingFlights(filters)
      : {};

    if (captainId) {
      where.captainId = captainId;
    }

    if (onlyPublic) {
      where.tracking = FlightTracking.Public;
    }

    const direction =
      filters?.order === FlightListOrder.Ascending ? 'asc' : 'desc';

    const [flights, totalCount] = await Promise.all([
      this.prisma.flight.findMany({
        where,
        select: flightWithAircraftAndAirportsFields,
        skip: filters ? (filters.page - 1) * filters.limit : undefined,
        take: filters ? filters.limit : undefined,
        orderBy:
          filters && filters.sort !== FlightListSort.CreatedAt
            ? timesheetOrder(filters.sort, direction)
            : { createdAt: direction },
      }),
      this.prisma.flight.count({ where }),
    ]);

    return { flights: flights.map(toFlightResponse), totalCount };
  }

  async findAirportsOfFlights(
    phase?: FlightPhase,
    airportType?: AirportType,
  ): Promise<FlightAirport[]> {
    const rows = await this.prisma.airportsOnFlights.findMany({
      where: { airportType, flight: inPhase(phase) },
      distinct: ['airportId'],
      select: { airport: { select: flightAirportFields } },
      orderBy: [
        { airport: { iataCode: 'asc' } },
        { airport: { icaoCode: 'asc' } },
      ],
    });

    return rows.map((row) => row.airport);
  }

  async findCaptainIds(phase?: FlightPhase): Promise<string[]> {
    const groups = await this.prisma.flight.groupBy({
      by: ['captainId'],
      where: { AND: [inPhase(phase), { captainId: { not: null } }] },
    });

    return groups
      .map((group) => group.captainId)
      .filter((captainId) => captainId !== null);
  }

  async findHistoryByAircraftId(
    aircraftId: string,
  ): Promise<FlightHistoryPage> {
    const where: Prisma.FlightWhereInput = { aircraftId };

    const [flights, totalCount] = await Promise.all([
      this.prisma.flight.findMany({
        where,
        select: flightHistoryFields,
        // newest first; flightNumber + id keep the order stable when flights
        // share a createdAt
        orderBy: [
          { createdAt: 'desc' },
          { flightNumber: 'asc' },
          { id: 'asc' },
        ],
      }),
      this.prisma.flight.count({ where }),
    ]);

    return {
      flights: flights.map((flight) => withTimesheet(flight)),
      totalCount,
    };
  }

  async findAbandoned(before: Date): Promise<AbandonedFlights> {
    const checkedInBefore: Prisma.FlightWhereInput = {
      flightEvent: {
        some: {
          type: FlightEventType.PilotCheckedIn,
          createdAt: { lte: before },
        },
      },
    };
    const idsOf = async (where: Prisma.FlightWhereInput) =>
      (await this.prisma.flight.findMany({ where, select: { id: true } })).map(
        ({ id }) => id,
      );

    const [notBoarded, unfinished, notOnBlock, unclosed] = await Promise.all([
      idsOf({
        status: { in: statusesWithin(NOT_BOARDED) },
        ...checkedInBefore,
      }),
      idsOf({
        status: { in: statusesWithin(UNFINISHED) },
        ...checkedInBefore,
        OR: [
          { scheduledOnBlockTime: null },
          { scheduledOnBlockTime: { lte: before } },
        ],
      }),
      idsOf({
        status: { in: statusesWithin(NOT_ON_BLOCK) },
        flightEvent: {
          none: { actorId: { not: null }, createdAt: { gt: before } },
        },
      }),
      idsOf({
        status: { in: statusesWithin(UNCLOSED) },
        actualOnBlockTime: { lte: before },
        OR: [
          { scheduledOnBlockTime: null },
          { scheduledOnBlockTime: { lte: before } },
        ],
      }),
    ]);

    return { notBoarded, unfinished, notOnBlock, unclosed };
  }

  async remove(id: string): Promise<void> {
    await this.prisma.airportsOnFlights.deleteMany({ where: { flightId: id } });
    await this.prisma.flightEvent.deleteMany({ where: { flightId: id } });
    await this.prisma.flight.delete({ where: { id } });
  }

  async getCaptainId(flightId: string): Promise<string | null> {
    const flight = await this.prisma.flight.findUnique({
      where: { id: flightId },
      select: { captainId: true },
    });

    if (!flight) {
      throw new FlightDoesNotExistError();
    }

    return flight.captainId;
  }

  async pinCabinLayout(
    id: string,
    cabinLayout: string,
    cabinLayoutRevision: number,
    manifestRegeneratedAt: Date | null,
  ): Promise<void> {
    await this.prisma.flight.update({
      where: { id },
      data: {
        cabinLayout,
        cabinLayoutRevision,
        manifestRegeneratedAt,
        manifestRevision: { increment: 1 },
      },
    });
  }

  async getManifestPin(id: string): Promise<ManifestPin | null> {
    return this.prisma.flight.findUnique({
      where: { id },
      select: {
        aircraftId: true,
        operatorId: true,
        cabinLayout: true,
        cabinLayoutRevision: true,
        manifestRegeneratedAt: true,
        manifestRevision: true,
        captainId: true,
        greatCircleDistance: true,
      },
    });
  }

  async updateSimbriefData(
    id: string,
    ofp: FlightOfpDetails,
    simbriefRequestId: number,
    simbriefSequenceId: string,
    greatCircleDistance: number,
    totalFuelBurned: number,
  ): Promise<void> {
    await this.prisma.flight.update({
      where: { id },
      data: {
        source: FlightSource.Simbrief,
        ofpContent: ofp.ofpContent,
        ofpDocumentUrl: ofp.ofpDocumentUrl,
        runwayAnalysis: ofp.runwayAnalysis,
        simbriefRequestId,
        simbriefSequenceId,
        greatCircleDistance,
        totalFuelBurned,
      },
    });
  }

  async updatePlanIdentity(
    id: string,
    identity: PlanIdentityChange,
  ): Promise<void> {
    await this.prisma.flight.update({ where: { id }, data: identity });
  }

  async replaceAlternateAirports(
    id: string,
    alternates: AlternateAirportRequest[],
  ): Promise<AlternateAirportsReplacement> {
    return this.prisma.$transaction(async (tx) => {
      const rows = await tx.airportsOnFlights.findMany({
        where: { flightId: id },
        select: { airportId: true, airportType: true },
      });
      const primary = new Set(
        rows
          .filter(
            (row) =>
              row.airportType === AirportType.Departure ||
              row.airportType === AirportType.Destination,
          )
          .map((row) => row.airportId),
      );
      const before = rows
        .filter((row) => !primary.has(row.airportId))
        .map((row) => row.airportId);
      const after = alternates
        .map((alternate) => alternate.airportId)
        .filter((airportId) => !primary.has(airportId));

      await tx.airportsOnFlights.deleteMany({
        where: { flightId: id, airportId: { in: before } },
      });
      await tx.airportsOnFlights.createMany({
        data: alternates
          .filter((alternate) => !primary.has(alternate.airportId))
          .map((alternate) => ({
            flightId: id,
            airportId: alternate.airportId,
            airportType: alternate.type,
          })),
        skipDuplicates: true,
      });

      return {
        added: [
          ...new Set(after.filter((airportId) => !before.includes(airportId))),
        ],
        removed: before.filter((airportId) => !after.includes(airportId)),
      };
    });
  }

  async findOceanicCrossing(id: string): Promise<FlightOceanicCrossing | null> {
    const flight = await this.prisma.flight.findUnique({
      where: { id },
      select: {
        oceanicRouting: true,
        oceanicTrackId: true,
        oceanicTrackDirection: true,
        oceanicTracks: {
          orderBy: [{ direction: 'asc' }, { identifier: 'asc' }],
        },
      },
    });

    if (!flight) {
      return null;
    }

    return {
      routing: (flight.oceanicRouting ?? OceanicRouting.random) as Routing,
      trackId: flight.oceanicTrackId,
      direction: flight.oceanicTrackDirection as Direction | null,
      tracks: flight.oceanicTracks.map((track) => ({
        identifier: track.identifier,
        direction: track.direction as Direction,
        tmi: track.tmi,
        issuingOca: track.issuingOca,
        route: track.route,
        levels: track.levels,
        validFrom: track.validFrom,
        validTo: track.validTo,
        fixes: track.fixes as unknown as OceanicTrackFixSnapshot[],
      })),
    };
  }

  async replaceOceanicSnapshot(
    id: string,
    snapshot: OceanicSnapshot,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.flightOceanicTrack.deleteMany({ where: { flightId: id } });

      await tx.flight.update({
        where: { id },
        data: {
          oceanicRouting: snapshot.routing as OceanicRouting,
          oceanicTrackId: snapshot.trackId,
          oceanicTrackDirection: snapshot.direction as TrackDirection | null,
        },
      });

      if (snapshot.tracks.length === 0) {
        return;
      }

      await tx.flightOceanicTrack.createMany({
        data: snapshot.tracks.map((track) => ({
          flightId: id,
          identifier: track.identifier,
          direction: track.direction as TrackDirection,
          tmi: track.tmi,
          issuingOca: track.issuingOca,
          route: track.route,
          levels: track.levels,
          validFrom: track.validFrom,
          validTo: track.validTo,
          fixes: track.fixes as unknown as Prisma.InputJsonValue,
        })),
      });
    });
  }

  async replacePlannedRoute(id: string, plan: PlannedRoute): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.flightRouteFix.deleteMany({ where: { flightId: id } });

      if (plan.fixes.length > 0) {
        await tx.flightRouteFix.createMany({
          data: plan.fixes.map((fix) => ({
            flightId: id,
            ordinal: fix.ordinal,
            ident: fix.ident,
            posLat: fix.latitude,
            posLong: fix.longitude,
            altitude: fix.altitude,
            elapsedSeconds: fix.elapsedSeconds,
            distanceNm: fix.distanceNm,
            trackTrue: fix.trackTrue,
            trackMag: fix.trackMag,
            viaAirway: fix.viaAirway,
            stage: fix.stage,
            fuelFlow: fix.fuel.flow,
            fuelLeg: fix.fuel.leg,
            fuelUsed: fix.fuel.used,
            fuelMinimumOnBoard: fix.fuel.minimumOnBoard,
            fuelPlannedOnBoard: fix.fuel.plannedOnBoard,
            oat: fix.oat,
            isaDeviation: fix.isaDeviation,
            tropopause: fix.tropopause,
            mora: fix.mora,
            fir: fix.fir,
            windDirection: fix.wind.direction,
            windSpeed: fix.wind.speed,
            windLevels: fix.wind.levels as unknown as Prisma.InputJsonValue,
          })),
        });
      }

      await tx.flight.update({
        where: { id },
        data: { route: plan.route, atcRoute: plan.atcRoute },
      });
    });
  }

  async saveFixFuelReport(
    flightId: string,
    ordinal: number,
    actualOnBoard: number,
    reportedAt: Date,
  ): Promise<void> {
    await this.prisma.flightRouteFix.update({
      where: { flightId_ordinal: { flightId, ordinal } },
      data: { fuelActualOnBoard: actualOnBoard, fuelReportedAt: reportedAt },
    });
  }

  async findPlannedRoute(id: string): Promise<PlannedRoute | null> {
    const flight = await this.prisma.flight.findUnique({
      where: { id },
      select: {
        route: true,
        atcRoute: true,
        routeFixes: { orderBy: { ordinal: 'asc' } },
      },
    });

    if (!flight) {
      return null;
    }

    return {
      route: flight.route,
      atcRoute: flight.atcRoute,
      fixes: flight.routeFixes.map((fix) => ({
        ordinal: fix.ordinal,
        ident: fix.ident,
        latitude: fix.posLat.toNumber(),
        longitude: fix.posLong.toNumber(),
        altitude: fix.altitude,
        elapsedSeconds: fix.elapsedSeconds,
        distanceNm: fix.distanceNm,
        trackTrue: fix.trackTrue,
        trackMag: fix.trackMag,
        viaAirway: fix.viaAirway,
        stage: fix.stage,
        fuel: {
          flow: fix.fuelFlow,
          leg: fix.fuelLeg,
          used: fix.fuelUsed,
          minimumOnBoard: fix.fuelMinimumOnBoard,
          plannedOnBoard: fix.fuelPlannedOnBoard,
        },
        fuelReport:
          fix.fuelActualOnBoard === null || fix.fuelReportedAt === null
            ? null
            : {
                actualOnBoard: fix.fuelActualOnBoard,
                reportedAt: fix.fuelReportedAt,
              },
        oat: fix.oat,
        isaDeviation: fix.isaDeviation,
        tropopause: fix.tropopause,
        mora: fix.mora,
        fir: fix.fir,
        wind: {
          direction: fix.windDirection,
          speed: fix.windSpeed,
          levels: fix.windLevels as unknown as PlannedRouteWindLevel[],
        },
      })),
    };
  }

  async findEtopsSnapshot(id: string): Promise<StoredEtopsSnapshot | null> {
    const flight = await this.prisma.flight.findUnique({
      where: { id },
      select: {
        isEtops: true,
        ofpContent: true,
        etopsRuleMinutes: true,
        etopsRuleDistanceNm: true,
        etopsThresholdMinutes: true,
        etopsPoints: {
          orderBy: [
            { elapsedSeconds: 'asc' },
            { kind: 'asc' },
            { ordinal: 'asc' },
          ],
          include: { diversionAirports: { orderBy: { ordinal: 'asc' } } },
        },
        etopsAirports: { orderBy: { airportId: 'asc' } },
      },
    });

    if (!flight) {
      return null;
    }

    return {
      isEtops: flight.isEtops,
      hasPlan: flight.ofpContent !== null,
      rings: {
        ruleMinutes: flight.etopsRuleMinutes,
        ruleDistanceNm:
          flight.etopsRuleDistanceNm === null
            ? null
            : flight.etopsRuleDistanceNm.toNumber(),
        thresholdMinutes: flight.etopsThresholdMinutes,
      },
      points: flight.etopsPoints.map((point) => ({
        kind: point.kind as EtopsPointKind,
        ordinal: point.ordinal,
        isCritical: point.isCritical,
        adequateAirportId: point.adequateAirportId,
        position: {
          latitude: point.posLat.toNumber(),
          longitude: point.posLong.toNumber(),
        },
        elapsedSeconds: point.elapsedSeconds,
        condition: point.condition,
        diversionAirports: point.diversionAirports.map((airport) => ({
          airportId: airport.airportId,
          ordinal: airport.ordinal,
        })),
        fuel: {
          estimatedOnBoard: point.fuelEstimatedOnBoard,
          minimumOnBoard: point.fuelMinimumOnBoard,
          critical: point.fuelCritical,
          diversionBurn: point.fuelDiversionBurn,
          diversionSeconds: point.diversionSeconds,
          diversionAltitude: point.diversionAltitude,
        },
      })),
      airports: flight.etopsAirports.map((airport) => ({
        airportId: airport.airportId,
        suitabilityStart: airport.suitabilityStart,
        suitabilityEnd: airport.suitabilityEnd,
        plannedRunway: airport.plannedRunway,
        forecastCeiling: airport.forecastCeiling,
        forecastVisibility: airport.forecastVisibility,
        transitionAltitude: airport.transitionAltitude,
        transitionLevel: airport.transitionLevel,
      })),
    };
  }

  async replaceEtopsSnapshot(
    id: string,
    snapshot: EtopsSnapshot,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.flightEtopsPoint.deleteMany({ where: { flightId: id } });
      await tx.flightEtopsAirport.deleteMany({ where: { flightId: id } });

      await tx.flight.update({
        where: { id },
        data: {
          etopsRuleMinutes: snapshot.rings.ruleMinutes,
          etopsRuleDistanceNm: snapshot.rings.ruleDistanceNm,
          etopsThresholdMinutes: snapshot.rings.thresholdMinutes,
        },
      });

      for (const point of snapshot.points) {
        await tx.flightEtopsPoint.create({
          data: {
            flightId: id,
            kind: point.kind,
            ordinal: point.ordinal,
            isCritical: point.isCritical,
            adequateAirportId: point.adequateAirportId,
            posLat: point.position.latitude,
            posLong: point.position.longitude,
            elapsedSeconds: point.elapsedSeconds,
            condition: point.condition,
            fuelEstimatedOnBoard: point.fuel.estimatedOnBoard,
            fuelMinimumOnBoard: point.fuel.minimumOnBoard,
            fuelCritical: point.fuel.critical,
            fuelDiversionBurn: point.fuel.diversionBurn,
            diversionSeconds: point.fuel.diversionSeconds,
            diversionAltitude: point.fuel.diversionAltitude,
            diversionAirports: {
              create: point.diversionAirports.map((airport) => ({
                airportId: airport.airportId,
                ordinal: airport.ordinal,
              })),
            },
          },
        });
      }

      for (const airport of snapshot.airports) {
        await tx.flightEtopsAirport.create({
          data: { flightId: id, ...airport },
        });
      }
    });
  }

  async updateFlightPath(id: string, track: AdsbFlightTrack): Promise<boolean> {
    const currentPath = await this.getFlightPath(id);
    const newPath = deduplicatePositionReports([...currentPath, ...track]);
    const isFirstReceipt = currentPath.length === 0 && newPath.length > 0;

    await this.prisma.flight.update({
      where: { id },
      data: {
        positionReports: newPath,
        pathOutline: outlinePath(newPath),
        ...(isFirstReceipt && { isPathAvailable: true }),
      },
    });

    return isFirstReceipt;
  }

  private async airportExist(airportId: string): Promise<boolean> {
    const count = await this.prisma.airport.count({
      where: { id: airportId },
    });

    return count === 1;
  }

  async hasUnresolvedEmergency(flightId: string): Promise<boolean> {
    const count = await this.prisma.emergencyDeclaration.count({
      where: { flightId, resolvedAt: null },
    });

    return count > 0;
  }

  public async exists(flightId: string): Promise<boolean> {
    const count = await this.prisma.flight.count({ where: { id: flightId } });
    return count > 0;
  }

  async updateDepartureRunway(
    flightId: string,
    departureRunwayId: string,
  ): Promise<void> {
    await this.prisma.flight.update({
      where: { id: flightId },
      data: { departureRunwayId },
    });
  }

  async updateArrivalRunway(
    flightId: string,
    arrivalRunwayId: string,
  ): Promise<void> {
    await this.prisma.flight.update({
      where: { id: flightId },
      data: { arrivalRunwayId },
    });
  }

  async getArrivalParkingPositionId(flightId: string): Promise<string | null> {
    const flight = await this.prisma.flight.findUnique({
      where: { id: flightId },
      select: { arrivalParkingPositionId: true },
    });

    return flight?.arrivalParkingPositionId ?? null;
  }

  async getRepositionData(
    flightId: string,
  ): Promise<RepositionFlightData | null> {
    const flight = await this.prisma.flight.findUnique({
      where: { id: flightId },
      select: repositionFlightFields,
    });

    const departure = flight?.airports.find(
      (a) => a.airportType === AirportType.Departure,
    );
    const destination = flight?.airports.find(
      (a) => a.airportType === AirportType.Destination,
    );

    if (!flight || !departure || !destination) {
      return null;
    }

    return {
      source: flight.source,
      greatCircleDistance: flight.greatCircleDistance,
      departure: {
        id: departure.airport.id,
        location: departure.airport.location as unknown as {
          latitude: number;
          longitude: number;
        },
      },
      destination: {
        id: destination.airport.id,
        location: destination.airport.location as unknown as {
          latitude: number;
          longitude: number;
        },
      },
    };
  }

  async getCompletionStats(flightId: string): Promise<FlightCompletionStats> {
    const flight = await this.prisma.flight.findUnique({
      where: { id: flightId },
      select: flightCompletionStatsFields,
    });

    if (!flight) {
      throw new FlightDoesNotExistError();
    }

    return {
      captainId: flight.captainId,
      completedAt: flight.completedAt,
      greatCircleDistance: flight.greatCircleDistance,
      totalFuelBurned: flight.totalFuelBurned,
    };
  }

  async getCompletedFlightsByCaptain(
    captainId: string,
  ): Promise<CaptainFlightFact[]> {
    const flights = await this.prisma.flight.findMany({
      where: { captainId, completedAt: { not: null } },
      select: {
        id: true,
        completedAt: true,
        greatCircleDistance: true,
        totalFuelBurned: true,
        actualAirborneMinutes: true,
        actualBlockMinutes: true,
        operatorId: true,
        aircraft: { select: { type: true } },
        airports: {
          select: {
            airport: {
              select: {
                id: true,
                icaoCode: true,
                country: true,
                continent: true,
              },
            },
          },
        },
      },
    });

    return flights.map((flight) => ({
      flightId: flight.id,
      completedAt: flight.completedAt as Date,
      greatCircleDistance: flight.greatCircleDistance,
      fuelBurned: flight.totalFuelBurned,
      airborneMinutes: flight.actualAirborneMinutes,
      blockMinutes: flight.actualBlockMinutes,
      aircraftType: flight.aircraft.type,
      operatorId: flight.operatorId,
      airports: flight.airports.map((entry) => ({
        airportId: entry.airport.id,
        icaoCode: entry.airport.icaoCode,
        country: entry.airport.country,
        continent: entry.airport.continent,
      })),
    }));
  }
}
