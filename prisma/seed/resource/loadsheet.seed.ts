import { Prisma } from '../../client/client';
import { HOUR_MS } from '../../../src/core/utils/date';
import { roundTo } from '../../../src/core/utils/number';
import {
  FlightLoadsheet,
  Loadsheet,
} from '../../../src/modules/flights/model/loadsheet.model';
import {
  toCabinColumns,
  toFlightLoadsheet,
} from '../../../src/modules/flights/model/mapper/loadsheet.mapper';
import { LoadsheetRow } from '../../../src/modules/flights/model/loadsheet.model';

export const SEEDED_LOADSHEET_ISSUED_AT = new Date('2026-01-01 00:00');

const SEEDED_ACCEPTANCE_DELAY_MS = HOUR_MS;

const FLOW_DECIMALS = 2;

type SeededLoadsheets = {
  preliminary?: Loadsheet | Loadsheet[] | null;
  final?: Loadsheet | 'accepted' | null;
  issuedById?: string | null;
  finalIssuedById?: string | null;
  issuedAt?: Date;
  finalisedAt?: Date;
};

type SeededRow = Pick<LoadsheetRow, 'revision' | 'issuedAt' | 'finalisedAt'>;

function toRow(
  loadsheet: Loadsheet,
  revision: number,
  issuedById: string | null,
  issuedAt: Date,
  finalisedAt: Date | null,
): Prisma.FlightLoadsheetCreateWithoutFlightInput {
  return {
    revision,
    issuedBy: issuedById ? { connect: { id: issuedById } } : undefined,
    issuedAt,
    finalisedAt,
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

export function seedLoadsheets(
  loadsheets: SeededLoadsheets,
): Prisma.FlightLoadsheetCreateNestedManyWithoutFlightInput {
  const issuedById = loadsheets.issuedById ?? null;
  const issuedAt = loadsheets.issuedAt ?? SEEDED_LOADSHEET_ISSUED_AT;
  const preliminary = loadsheets.preliminary ?? [];
  const revisions = Array.isArray(preliminary) ? preliminary : [preliminary];

  const rows = revisions.map((loadsheet, index) =>
    toRow(loadsheet, index + 1, issuedById, issuedAt, null),
  );

  if (loadsheets.final === 'accepted') {
    const accepted = rows[rows.length - 1];

    accepted.finalisedAt =
      loadsheets.finalisedAt ??
      new Date(issuedAt.getTime() + SEEDED_ACCEPTANCE_DELAY_MS);
  } else if (loadsheets.final) {
    const finalIssuedById =
      loadsheets.finalIssuedById === undefined
        ? issuedById
        : loadsheets.finalIssuedById;
    const finalisedAt = loadsheets.finalisedAt ?? issuedAt;

    rows.push(
      toRow(
        loadsheets.final,
        rows.length + 1,
        finalIssuedById,
        finalisedAt,
        finalisedAt,
      ),
    );
  }

  return { create: rows };
}

export function isIssuedBeforeBoardingFinished(row: SeededRow): boolean {
  return row.finalisedAt === null || row.issuedAt < row.finalisedAt;
}

function latestOf(rows: LoadsheetRow[]): FlightLoadsheet | null {
  const [latest] = [...rows].sort(
    (left, right) => right.revision - left.revision,
  );

  return latest === undefined ? null : toFlightLoadsheet(latest);
}

export function plannedLoadsheet(rows: LoadsheetRow[]): FlightLoadsheet | null {
  return latestOf(rows.filter(isIssuedBeforeBoardingFinished));
}

export function finalLoadsheet(rows: LoadsheetRow[]): FlightLoadsheet | null {
  return latestOf(rows.filter((row) => row.finalisedAt !== null));
}

function airborneHoursOf(
  enrouteSeconds: number | null,
  scheduledTakeoffTime: Date | null,
  scheduledArrivalTime: Date | null,
): number {
  if (enrouteSeconds !== null) {
    return (enrouteSeconds * 1000) / HOUR_MS;
  }

  if (scheduledTakeoffTime === null || scheduledArrivalTime === null) {
    return 0;
  }

  return (
    (scheduledArrivalTime.getTime() - scheduledTakeoffTime.getTime()) / HOUR_MS
  );
}

export async function loadAverageFuelFlows(
  tx: Prisma.TransactionClient,
): Promise<void> {
  const loadsheets = await tx.flightLoadsheet.findMany({
    where: { fuelAverageFlow: null, fuelTrip: { not: null } },
    select: {
      id: true,
      fuelTrip: true,
      flight: {
        select: {
          scheduledTakeoffTime: true,
          scheduledArrivalTime: true,
          routeFixes: {
            select: { elapsedSeconds: true },
            orderBy: { ordinal: 'desc' },
            take: 1,
          },
        },
      },
    },
  });

  for (const { id, fuelTrip, flight } of loadsheets) {
    const { scheduledTakeoffTime, scheduledArrivalTime, routeFixes } = flight;

    if (!fuelTrip) {
      continue;
    }

    const airborneHours = airborneHoursOf(
      routeFixes[0]?.elapsedSeconds ?? null,
      scheduledTakeoffTime,
      scheduledArrivalTime,
    );

    if (airborneHours <= 0) {
      continue;
    }

    await tx.flightLoadsheet.update({
      where: { id },
      data: {
        fuelAverageFlow: roundTo(
          Number(fuelTrip) / airborneHours,
          FLOW_DECIMALS,
        ),
      },
    });
  }
}
