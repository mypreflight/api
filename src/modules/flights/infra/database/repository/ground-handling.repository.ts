import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import {
  FlightGroundHandling,
  GroundHandlingService as StoredService,
  GroundHandlingState as StoredState,
  Prisma,
} from 'prisma/client/client';
import { GroundHandling } from '../../../model/aggregate/ground-handling.aggregate';
import {
  GroundHandlingService,
  GroundHandlingSnapshot,
  GroundHandlingState,
  HoldProgress,
  PassengerProgress,
  ProgressAnchor,
} from '../../../model/ground-handling.model';

type StoredAnchor = { done: number; at: string };

type StoredPassengers = {
  done: number;
  total: number;
  anchor: StoredAnchor | null;
};

type StoredHold = {
  hold: string;
  unit: string;
  done: number;
  total: number;
  trip: number | null;
  trips: number | null;
  anchor: StoredAnchor | null;
};

@Injectable()
export class GroundHandlingRepository {
  constructor(private readonly prisma: PrismaService) {}

  async find(
    flightId: string,
    service: GroundHandlingService,
  ): Promise<GroundHandling | null> {
    const row = await this.prisma.flightGroundHandling.findUnique({
      where: {
        flightId_service: { flightId, service: service as StoredService },
      },
    });

    return row === null ? null : GroundHandling.restore(toSnapshot(row));
  }

  async listForFlight(flightId: string): Promise<GroundHandling[]> {
    const rows = await this.prisma.flightGroundHandling.findMany({
      where: { flightId },
      orderBy: { startedAt: 'asc' },
    });

    return rows.map((row) => GroundHandling.restore(toSnapshot(row)));
  }

  async save(handling: GroundHandling): Promise<void> {
    const snapshot = handling.snapshot();
    const data = {
      state: snapshot.state as StoredState,
      startedAt: snapshot.startedAt,
      lastSeenAt: snapshot.lastSeenAt,
      completedAt: snapshot.completedAt,
      passengers:
        snapshot.passengers === null
          ? Prisma.DbNull
          : (storePassengers(snapshot.passengers) as Prisma.InputJsonValue),
      bagsPercent: snapshot.bagsPercent,
      holds: snapshot.holds.map(storeHold) as Prisma.InputJsonValue,
    };

    await this.prisma.flightGroundHandling.upsert({
      where: {
        flightId_service: {
          flightId: snapshot.flightId,
          service: snapshot.service as StoredService,
        },
      },
      create: {
        flightId: snapshot.flightId,
        service: snapshot.service as StoredService,
        ...data,
      },
      update: data,
    });
  }
}

function toSnapshot(row: FlightGroundHandling): GroundHandlingSnapshot {
  const passengers = row.passengers as StoredPassengers | null;
  const holds = row.holds as StoredHold[];

  return {
    flightId: row.flightId,
    service: row.service as GroundHandlingService,
    state: row.state as GroundHandlingState,
    startedAt: row.startedAt,
    lastSeenAt: row.lastSeenAt,
    completedAt: row.completedAt,
    passengers:
      passengers === null
        ? null
        : { ...passengers, anchor: restoreAnchor(passengers.anchor) },
    bagsPercent: row.bagsPercent,
    holds: holds.map((hold) => ({
      ...hold,
      anchor: restoreAnchor(hold.anchor),
    })),
  };
}

function storePassengers(passengers: PassengerProgress): StoredPassengers {
  return {
    done: passengers.done,
    total: passengers.total,
    anchor: storeAnchor(passengers.anchor),
  };
}

function storeHold(hold: HoldProgress): StoredHold {
  return {
    hold: hold.hold,
    unit: hold.unit,
    done: hold.done,
    total: hold.total,
    trip: hold.trip,
    trips: hold.trips,
    anchor: storeAnchor(hold.anchor),
  };
}

function storeAnchor(anchor: ProgressAnchor | null): StoredAnchor | null {
  return anchor === null
    ? null
    : { done: anchor.done, at: anchor.at.toISOString() };
}

function restoreAnchor(anchor: StoredAnchor | null): ProgressAnchor | null {
  return anchor === null
    ? null
    : { done: anchor.done, at: new Date(anchor.at) };
}
