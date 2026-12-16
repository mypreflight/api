import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../core/provider/prisma/prisma.service';
import { Prisma } from 'prisma/client/client';
import {
  FlightLoadsheet,
  Loadsheet,
  PassengerCounts,
} from '../../../model/loadsheet.model';
import {
  toCabinColumns,
  toFlightLoadsheet,
} from '../../../model/mapper/loadsheet.mapper';
import { LoadsheetRevisionConflictError } from '../../../model/error/flight.error';

function toFigures(
  loadsheet: Loadsheet,
): Omit<
  Prisma.FlightLoadsheetCreateManyInput,
  'flightId' | 'revision' | 'issuedById' | 'issuedAt' | 'finalisedAt'
> {
  return {
    pilots: loadsheet.flightCrew.pilots,
    reliefPilots: loadsheet.flightCrew.reliefPilots,
    cabinCrew: loadsheet.flightCrew.cabinCrew,
    passengers: loadsheet.passengers,
    ...toCabinColumns(loadsheet.passengersByCabin),
    passengerMass: loadsheet.passengerMass ?? null,
    cargo: loadsheet.cargo,
    payload: loadsheet.payload,
    zeroFuelWeight: loadsheet.zeroFuelWeight,
    blockFuel: loadsheet.blockFuel,
    fuelBlock: loadsheet.fuel?.block ?? null,
    fuelTaxi: loadsheet.fuel?.taxi ?? null,
    fuelTrip: loadsheet.fuel?.trip ?? null,
    fuelAlternate: loadsheet.fuel?.alternate ?? null,
    fuelReserve: loadsheet.fuel?.reserve ?? null,
    fuelContingencyType: loadsheet.fuel?.contingencyType ?? null,
    fuelContingencyAmount: loadsheet.fuel?.contingencyAmount ?? null,
    fuelMel: loadsheet.fuel?.mel ?? null,
    fuelAtc: loadsheet.fuel?.atc ?? null,
    fuelWxx: loadsheet.fuel?.wxx ?? null,
    fuelExtra: loadsheet.fuel?.extra ?? null,
    fuelTankering: loadsheet.fuel?.tankering ?? null,
    fuelEtops: loadsheet.fuel?.etops ?? null,
    fuelMinTakeoff: loadsheet.fuel?.minTakeoff ?? null,
    fuelPlanTakeoff: loadsheet.fuel?.planTakeoff ?? null,
    fuelPlanLanding: loadsheet.fuel?.planLanding ?? null,
    fuelAverageFlow: loadsheet.fuel?.averageFuelFlow ?? null,
    fuelMaxTanks: loadsheet.fuel?.maxTanks ?? null,
  };
}

function isRevisionTaken(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  );
}

function finalisedFilter(
  final: boolean | undefined,
): Prisma.DateTimeNullableFilter | null | undefined {
  if (final === undefined) {
    return undefined;
  }

  return final ? { not: null } : null;
}

@Injectable()
export class FlightLoadsheetsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listBy(flightId: string, final?: boolean): Promise<FlightLoadsheet[]> {
    const rows = await this.prisma.flightLoadsheet.findMany({
      where: {
        flightId,
        finalisedAt: finalisedFilter(final),
      },
      orderBy: { revision: 'asc' },
    });

    return rows.map(toFlightLoadsheet);
  }

  async findLatest(flightId: string): Promise<FlightLoadsheet | null> {
    const row = await this.prisma.flightLoadsheet.findFirst({
      where: { flightId },
      orderBy: { revision: 'desc' },
    });

    return row === null ? null : toFlightLoadsheet(row);
  }

  async findFinal(flightId: string): Promise<FlightLoadsheet | null> {
    const row = await this.prisma.flightLoadsheet.findFirst({
      where: { flightId, finalisedAt: { not: null } },
    });

    return row === null ? null : toFlightLoadsheet(row);
  }

  async hasAny(flightId: string): Promise<boolean> {
    const count = await this.prisma.flightLoadsheet.count({
      where: { flightId },
    });

    return count > 0;
  }

  async issueRevision(
    flightId: string,
    loadsheet: Loadsheet,
    issuedById: string,
  ): Promise<void> {
    await this.issue(flightId, loadsheet, issuedById, null);
  }

  async issueFinal(
    flightId: string,
    loadsheet: Loadsheet,
    issuedById: string,
  ): Promise<void> {
    await this.issue(flightId, loadsheet, issuedById, new Date());
  }

  async markFinal(id: string): Promise<void> {
    try {
      const { count } = await this.prisma.flightLoadsheet.updateMany({
        where: { id, finalisedAt: null },
        data: { finalisedAt: new Date() },
      });

      if (count === 0) {
        throw new LoadsheetRevisionConflictError();
      }
    } catch (error) {
      if (isRevisionTaken(error)) {
        throw new LoadsheetRevisionConflictError();
      }

      throw error;
    }
  }

  async recordCabinSplit(
    id: string,
    passengersByCabin: PassengerCounts,
  ): Promise<void> {
    await this.prisma.flightLoadsheet.updateMany({
      where: {
        id,
        firstPassengers: null,
        businessPassengers: null,
        premiumEconomyPassengers: null,
        economyPassengers: null,
      },
      data: toCabinColumns(passengersByCabin),
    });
  }

  private async issue(
    flightId: string,
    loadsheet: Loadsheet,
    issuedById: string,
    finalisedAt: Date | null,
  ): Promise<void> {
    const latest = await this.prisma.flightLoadsheet.findFirst({
      where: { flightId },
      orderBy: { revision: 'desc' },
      select: { revision: true },
    });

    try {
      await this.prisma.flightLoadsheet.create({
        data: {
          ...toFigures(loadsheet),
          flightId,
          revision: (latest?.revision ?? 0) + 1,
          issuedById,
          issuedAt: finalisedAt ?? new Date(),
          finalisedAt,
        },
      });
    } catch (error) {
      if (isRevisionTaken(error)) {
        throw new LoadsheetRevisionConflictError();
      }

      throw error;
    }
  }
}
