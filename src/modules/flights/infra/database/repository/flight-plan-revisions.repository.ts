import { Injectable } from '@nestjs/common';
import { AirportsOnFlights, Prisma } from 'prisma/client/client';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import {
  OperationalFlightPlan,
  RouteMapData,
} from '../../../../../core/provider/simbrief/type/simbrief.types';
import { FlightEventScope } from '../../../../../core/domain/events/dto/flight.events';
import {
  BASELINE_REVISION_STATUSES,
  FlightPlanFacts,
  FlightPlanRevisionRecord,
  FlightPlanRevisionStatus,
  FlightPlanUpdateContext,
} from '../../../model/flight-plan-revision.model';
import {
  FlightSource,
  FlightStatus,
  PlannedRunwayDesignator,
} from '../../../model/flight.model';
import { AirportType } from '../../../../airports/model/airport.model';

export type PendingFlightPlanRevision = FlightPlanRevisionRecord & {
  plan: OperationalFlightPlan;
  routeMapData: RouteMapData | null;
};

export type WatchedFlight = {
  flightId: string;
  createdById: string;
};

/** The runways a flight's current plan names at one airport it still lacks. */
export type FlightAwaitingPlannedRunways = {
  flightId: string;
  departure: PlannedRunwayDesignator | null;
  arrival: PlannedRunwayDesignator | null;
};

export type FlightPlanDecision = {
  status: FlightPlanRevisionStatus.Accepted | FlightPlanRevisionStatus.Rejected;
  deciderId: string;
  scope: FlightEventScope;
};

const recordSelect = {
  id: true,
  flightId: true,
  simbriefRequestId: true,
  release: true,
  generatedAt: true,
  status: true,
  facts: true,
  foundAt: true,
  decidedAt: true,
  decidedByScope: true,
  decidedBy: { select: { id: true, name: true } },
} satisfies Prisma.FlightPlanRevisionSelect;

type RecordRow = Prisma.FlightPlanRevisionGetPayload<{
  select: typeof recordSelect;
}>;

function toRecord(row: RecordRow): FlightPlanRevisionRecord {
  return {
    id: row.id,
    flightId: row.flightId,
    simbriefRequestId: row.simbriefRequestId,
    release: row.release,
    generatedAt: row.generatedAt,
    status: row.status as FlightPlanRevisionStatus,
    facts: row.facts as unknown as FlightPlanFacts,
    foundAt: row.foundAt,
    decidedAt: row.decidedAt,
    decidedBy: row.decidedBy,
    decidedByScope: row.decidedByScope as FlightEventScope | null,
  };
}

function airportOfType(
  airports: Pick<AirportsOnFlights, 'airportId' | 'airportType'>[],
  type: AirportType,
): string | null {
  return (
    airports.find((airport) => airport.airportType === type)?.airportId ?? null
  );
}

function toJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

@Injectable()
export class FlightPlanRevisionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async recordImported(
    flightId: string,
    facts: FlightPlanFacts,
  ): Promise<string> {
    const created = await this.prisma.flightPlanRevision.create({
      data: {
        flightId,
        simbriefRequestId: facts.requestId,
        release: facts.release,
        generatedAt: facts.generatedAt ? new Date(facts.generatedAt) : null,
        status: FlightPlanRevisionStatus.Imported,
        facts: toJson(facts),
      },
      select: { id: true },
    });

    return created.id;
  }

  async findContext(flightId: string): Promise<FlightPlanUpdateContext | null> {
    const flight = await this.prisma.flight.findUnique({
      where: { id: flightId },
      select: {
        id: true,
        status: true,
        source: true,
        createdById: true,
        captainId: true,
        scheduledOffBlockTime: true,
        airports: {
          where: {
            airportType: {
              in: [AirportType.Departure, AirportType.Destination],
            },
          },
          select: { airportId: true, airportType: true },
        },
      },
    });

    if (flight === null) {
      return null;
    }

    return {
      flightId: flight.id,
      status: flight.status,
      createdById: flight.createdById,
      captainId: flight.captainId,
      scheduledOffBlockTime: flight.scheduledOffBlockTime,
      departureAirportId: airportOfType(flight.airports, AirportType.Departure),
      destinationAirportId: airportOfType(
        flight.airports,
        AirportType.Destination,
      ),
      baseline:
        flight.source === FlightSource.Simbrief
          ? await this.findBaseline(flightId)
          : null,
    };
  }

  async findBaseline(
    flightId: string,
  ): Promise<FlightPlanRevisionRecord | null> {
    const row = await this.prisma.flightPlanRevision.findFirst({
      where: {
        flightId,
        status: { in: [...BASELINE_REVISION_STATUSES] },
      },
      orderBy: { foundAt: 'desc' },
      select: recordSelect,
    });

    return row === null ? null : toRecord(row);
  }

  async findByRequestId(
    flightId: string,
    simbriefRequestId: number,
  ): Promise<FlightPlanRevisionRecord | null> {
    const row = await this.prisma.flightPlanRevision.findUnique({
      where: { flightId_simbriefRequestId: { flightId, simbriefRequestId } },
      select: recordSelect,
    });

    return row === null ? null : toRecord(row);
  }

  async findPending(
    flightId: string,
  ): Promise<PendingFlightPlanRevision | null> {
    const row = await this.prisma.flightPlanRevision.findFirst({
      where: { flightId, status: FlightPlanRevisionStatus.Pending },
      select: { ...recordSelect, plan: true, routeMapData: true },
    });

    if (row === null || row.plan === null) {
      return null;
    }

    return {
      ...toRecord(row),
      plan: row.plan as unknown as OperationalFlightPlan,
      routeMapData: row.routeMapData as RouteMapData | null,
    };
  }

  async list(flightId: string): Promise<FlightPlanRevisionRecord[]> {
    const rows = await this.prisma.flightPlanRevision.findMany({
      where: { flightId },
      orderBy: { foundAt: 'asc' },
      select: recordSelect,
    });

    return rows.map(toRecord);
  }

  async recordPending(
    flightId: string,
    facts: FlightPlanFacts,
    plan: OperationalFlightPlan,
    routeMapData: RouteMapData | null,
  ): Promise<FlightPlanRevisionRecord> {
    return this.prisma.$transaction(async (tx) => {
      await tx.flightPlanRevision.updateMany({
        where: { flightId, status: FlightPlanRevisionStatus.Pending },
        data: {
          status: FlightPlanRevisionStatus.Superseded,
          plan: Prisma.DbNull,
          routeMapData: Prisma.DbNull,
        },
      });

      const offered = {
        release: facts.release,
        generatedAt: facts.generatedAt ? new Date(facts.generatedAt) : null,
        status: FlightPlanRevisionStatus.Pending,
        facts: toJson(facts),
        plan: toJson(plan),
        routeMapData:
          routeMapData === null ? Prisma.DbNull : toJson(routeMapData),
        foundAt: new Date(),
        decidedAt: null,
        decidedById: null,
        decidedByScope: null,
      };

      const row = await tx.flightPlanRevision.upsert({
        where: {
          flightId_simbriefRequestId: {
            flightId,
            simbriefRequestId: facts.requestId,
          },
        },
        create: { flightId, simbriefRequestId: facts.requestId, ...offered },
        update: offered,
        select: recordSelect,
      });

      return toRecord(row);
    });
  }

  async claim(
    flightId: string,
    revisionId: string,
    decision: FlightPlanDecision,
  ): Promise<boolean> {
    const { count } = await this.prisma.flightPlanRevision.updateMany({
      where: {
        id: revisionId,
        flightId,
        status: FlightPlanRevisionStatus.Pending,
      },
      data: {
        status: decision.status,
        decidedAt: new Date(),
        decidedById: decision.deciderId,
        decidedByScope: decision.scope,
      },
    });

    return count > 0;
  }

  async reopen(revisionId: string): Promise<void> {
    await this.prisma.flightPlanRevision.update({
      where: { id: revisionId },
      data: {
        status: FlightPlanRevisionStatus.Pending,
        decidedAt: null,
        decidedById: null,
        decidedByScope: null,
      },
    });
  }

  async forgetPlan(revisionId: string): Promise<void> {
    await this.prisma.flightPlanRevision.update({
      where: { id: revisionId },
      data: { plan: Prisma.DbNull, routeMapData: Prisma.DbNull },
    });
  }

  async supersedePending(flightId: string): Promise<boolean> {
    return this.closePending(flightId, FlightPlanRevisionStatus.Superseded);
  }

  async expirePending(flightId: string): Promise<boolean> {
    return this.closePending(flightId, FlightPlanRevisionStatus.Expired);
  }

  private async closePending(
    flightId: string,
    status: FlightPlanRevisionStatus,
  ): Promise<boolean> {
    const { count } = await this.prisma.flightPlanRevision.updateMany({
      where: { flightId, status: FlightPlanRevisionStatus.Pending },
      data: { status, plan: Prisma.DbNull, routeMapData: Prisma.DbNull },
    });

    return count > 0;
  }

  async listWatchedFlights(statuses: FlightStatus[]): Promise<WatchedFlight[]> {
    const flights = await this.prisma.flight.findMany({
      where: {
        status: { in: statuses },
        source: FlightSource.Simbrief,
        createdById: { not: null },
        planRevisions: {
          some: { status: { in: [...BASELINE_REVISION_STATUSES] } },
        },
      },
      select: { id: true, createdById: true },
      orderBy: { id: 'asc' },
    });

    return flights.map((flight) => ({
      flightId: flight.id,
      createdById: flight.createdById as string,
    }));
  }

  /**
   * Flights in the given statuses that depart from or arrive at the airport
   * without a runway there, with the runway their current plan names for it.
   */
  async listAwaitingPlannedRunways(
    airportId: string,
    statuses: FlightStatus[],
  ): Promise<FlightAwaitingPlannedRunways[]> {
    const flights = await this.prisma.flight.findMany({
      where: {
        status: { in: statuses },
        source: FlightSource.Simbrief,
        OR: [
          {
            departureRunwayId: null,
            airports: {
              some: { airportId, airportType: AirportType.Departure },
            },
          },
          {
            arrivalRunwayId: null,
            airports: {
              some: { airportId, airportType: AirportType.Destination },
            },
          },
        ],
      },
      select: {
        id: true,
        departureRunwayId: true,
        arrivalRunwayId: true,
        airports: {
          where: { airportId },
          select: { airportType: true },
        },
        planRevisions: {
          where: { status: { in: [...BASELINE_REVISION_STATUSES] } },
          orderBy: { foundAt: 'desc' },
          take: 1,
          select: { facts: true },
        },
      },
      orderBy: { id: 'asc' },
    });

    return flights.flatMap((flight) => {
      const [baseline] = flight.planRevisions;

      if (!baseline) {
        return [];
      }

      const facts = baseline.facts as unknown as FlightPlanFacts;
      const types = flight.airports.map((airport) => airport.airportType);
      const plannedAt = (designator: string | null, missing: boolean) =>
        missing && designator !== null ? { airportId, designator } : null;

      return [
        {
          flightId: flight.id,
          departure: plannedAt(
            facts.departureRunway,
            flight.departureRunwayId === null &&
              types.includes(AirportType.Departure),
          ),
          arrival: plannedAt(
            facts.arrivalRunway,
            flight.arrivalRunwayId === null &&
              types.includes(AirportType.Destination),
          ),
        },
      ];
    });
  }
}
