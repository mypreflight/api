import { FlightPlanRevisionStatus } from '../flight-plan-revision.model';
import {
  FlightLoadsheet,
  FuelBreakdown,
  PassengerCounts,
  CABINS,
  CABIN_COLUMNS,
  CabinColumn,
  DecimalValue,
  LoadsheetRow,
} from '../loadsheet.model';

function tons(value: DecimalValue): number {
  return value.toNumber();
}

function optionalTons(value: DecimalValue | null): number | undefined {
  return value === null ? undefined : value.toNumber();
}

function toFuelBreakdown(row: LoadsheetRow): FuelBreakdown | null {
  const {
    fuelBlock,
    fuelTaxi,
    fuelTrip,
    fuelAlternate,
    fuelReserve,
    fuelContingencyAmount,
    fuelMel,
    fuelAtc,
    fuelWxx,
    fuelExtra,
    fuelTankering,
  } = row;

  if (
    fuelBlock === null ||
    fuelTaxi === null ||
    fuelTrip === null ||
    fuelAlternate === null ||
    fuelReserve === null ||
    fuelContingencyAmount === null ||
    fuelMel === null ||
    fuelAtc === null ||
    fuelWxx === null ||
    fuelExtra === null ||
    fuelTankering === null
  ) {
    return null;
  }

  return {
    block: tons(fuelBlock),
    taxi: tons(fuelTaxi),
    trip: tons(fuelTrip),
    alternate: tons(fuelAlternate),
    reserve: tons(fuelReserve),
    contingencyType: row.fuelContingencyType,
    contingencyAmount: tons(fuelContingencyAmount),
    mel: tons(fuelMel),
    atc: tons(fuelAtc),
    wxx: tons(fuelWxx),
    extra: tons(fuelExtra),
    tankering: tons(fuelTankering),
    etops: optionalTons(row.fuelEtops),
    minTakeoff: optionalTons(row.fuelMinTakeoff),
    planTakeoff: optionalTons(row.fuelPlanTakeoff),
    planLanding: optionalTons(row.fuelPlanLanding),
    averageFuelFlow: optionalTons(row.fuelAverageFlow),
    maxTanks: optionalTons(row.fuelMaxTanks),
  };
}

function toPassengersByCabin(row: LoadsheetRow): PassengerCounts | null {
  const counts = CABINS.reduce<PassengerCounts>((seated, cabin) => {
    const passengers = row[CABIN_COLUMNS[cabin]];

    return passengers === null ? seated : { ...seated, [cabin]: passengers };
  }, {});

  return Object.keys(counts).length === 0 ? null : counts;
}

export function toCabinColumns(
  passengersByCabin: PassengerCounts | null | undefined,
): Record<CabinColumn, number | null> {
  const breakdown = passengersByCabin ?? {};

  return CABINS.reduce(
    (columns, cabin) => ({
      ...columns,
      [CABIN_COLUMNS[cabin]]: breakdown[cabin] ?? null,
    }),
    {} as Record<CabinColumn, number | null>,
  );
}

export function toFlightLoadsheet(row: LoadsheetRow): FlightLoadsheet {
  return {
    id: row.id,
    revision: row.revision,
    isFinal: row.finalisedAt !== null,
    issuedById: row.issuedById,
    issuedAt: row.issuedAt,
    finalisedAt: row.finalisedAt,
    flightPlanRelease:
      row.flightPlanRevision?.status === FlightPlanRevisionStatus.Accepted
        ? row.flightPlanRevision.release
        : null,
    flightCrew: {
      pilots: row.pilots,
      reliefPilots: row.reliefPilots,
      cabinCrew: row.cabinCrew,
    },
    passengers: row.passengers,
    passengersByCabin: toPassengersByCabin(row),
    passengerMass:
      row.passengerMass === null ? null : row.passengerMass.toNumber(),
    cargo: tons(row.cargo),
    payload: tons(row.payload),
    zeroFuelWeight: tons(row.zeroFuelWeight),
    blockFuel: tons(row.blockFuel),
    fuel: toFuelBreakdown(row),
  };
}
