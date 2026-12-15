import {
  AirportListChange,
  DEPARTURE_WINDOW_HOURS,
  EtopsChange,
  FlightPlanChanges,
  FlightPlanFacts,
  FlightPlanIdentity,
  FlightPlanMismatch,
  LoadsheetChange,
  ManifestRedraws,
  NumberChange,
  TextChange,
} from '../flight-plan-revision.model';
import { FuelBreakdown, Loadsheet, PassengerCounts } from '../loadsheet.model';
import { HOUR_MS } from '../../../../core/utils/date';
import {
  exceedsSeats,
  roundToTons,
  seatPassengersKeepingWeights,
} from './loadsheet.calculation';

export type PlanChanges = Omit<FlightPlanChanges, 'loadsheet'>;

export function findPlanMismatch(
  flight: FlightPlanIdentity,
  plan: FlightPlanFacts,
): FlightPlanMismatch | null {
  if (plan.departure !== flight.departure) {
    return FlightPlanMismatch.Departure;
  }

  if (plan.destination !== flight.destination) {
    return FlightPlanMismatch.Destination;
  }

  if (plan.aircraftType !== flight.aircraftType) {
    return FlightPlanMismatch.AircraftType;
  }

  if (plan.registration !== flight.registration) {
    return FlightPlanMismatch.Registration;
  }

  if (plan.airline !== flight.airline) {
    return FlightPlanMismatch.Airline;
  }

  const offBlockShift = Math.abs(
    new Date(plan.estimated.offBlockTime).getTime() -
      flight.scheduledOffBlockTime.getTime(),
  );

  if (offBlockShift > DEPARTURE_WINDOW_HOURS * HOUR_MS) {
    return FlightPlanMismatch.DepartureTime;
  }

  return null;
}

function textChange(
  before: string | null,
  after: string | null,
): TextChange | null {
  return before === after ? null : { before, after };
}

function numberChange(
  before: number | null,
  after: number | null,
): NumberChange | null {
  return before === after ? null : { before, after };
}

function tonsChange(before: number, after: number): NumberChange | null {
  return roundToTons(before) === roundToTons(after)
    ? null
    : { before: roundToTons(before), after: roundToTons(after) };
}

function sameList(before: string[], after: string[]): boolean {
  return (
    before.length === after.length &&
    before.every((icaoCode, index) => icaoCode === after[index])
  );
}

function listChange(before: string[], after: string[]): AirportListChange {
  return {
    before,
    after,
    added: after.filter((icaoCode) => !before.includes(icaoCode)),
    removed: before.filter((icaoCode) => !after.includes(icaoCode)),
  };
}

function etopsChange(
  before: FlightPlanFacts,
  after: FlightPlanFacts,
): EtopsChange | null {
  const airports = listChange(before.etopsAirports, after.etopsAirports);

  if (
    before.isEtops === after.isEtops &&
    airports.added.length === 0 &&
    airports.removed.length === 0
  ) {
    return null;
  }

  return {
    before: before.isEtops,
    after: after.isEtops,
    airportsAdded: airports.added,
    airportsRemoved: airports.removed,
  };
}

export function estimatesChanged(
  before: FlightPlanFacts,
  after: FlightPlanFacts,
): boolean {
  const { estimated: was } = before;
  const { estimated: is } = after;

  return (
    was.offBlockTime !== is.offBlockTime ||
    was.takeoffTime !== is.takeoffTime ||
    was.arrivalTime !== is.arrivalTime ||
    was.onBlockTime !== is.onBlockTime
  );
}

export function alternatesChanged(
  before: FlightPlanFacts,
  after: FlightPlanFacts,
): boolean {
  return (
    !sameList(before.alternates, after.alternates) ||
    before.enrouteAlternate !== after.enrouteAlternate ||
    !sameList(before.etopsAirports, after.etopsAirports)
  );
}

export function compareFlightPlans(
  before: FlightPlanFacts,
  after: FlightPlanFacts,
): PlanChanges {
  return {
    flightNumber: textChange(before.flightNumber, after.flightNumber),
    atcCallsign: textChange(before.atcCallsign, after.atcCallsign),
    estimatedTimes: estimatesChanged(before, after)
      ? { before: before.estimated, after: after.estimated }
      : null,
    route: textChange(before.route, after.route),
    cruiseAltitude: numberChange(before.cruiseAltitude, after.cruiseAltitude),
    routeDistance: numberChange(before.routeDistance, after.routeDistance),
    timeEnroute: numberChange(before.timeEnroute, after.timeEnroute),
    alternates: sameList(before.alternates, after.alternates)
      ? null
      : listChange(before.alternates, after.alternates),
    enrouteAlternate: textChange(
      before.enrouteAlternate,
      after.enrouteAlternate,
    ),
    etops: etopsChange(before, after),
    departureRunway: textChange(before.departureRunway, after.departureRunway),
    arrivalRunway: textChange(before.arrivalRunway, after.arrivalRunway),
    tripFuel: tonsChange(before.tripFuel, after.tripFuel),
  };
}

function sameTons(
  before: number | null | undefined,
  after: number | null | undefined,
): boolean {
  if (before === null || before === undefined) {
    return after === null || after === undefined;
  }

  return (
    after !== null &&
    after !== undefined &&
    roundToTons(before) === roundToTons(after)
  );
}

const FUEL_TONS: (keyof FuelBreakdown)[] = [
  'block',
  'taxi',
  'trip',
  'alternate',
  'reserve',
  'contingencyAmount',
  'mel',
  'atc',
  'wxx',
  'extra',
  'tankering',
  'etops',
  'minTakeoff',
  'planTakeoff',
  'planLanding',
  'averageFuelFlow',
  'maxTanks',
];

function sameFuel(
  before: FuelBreakdown | null | undefined,
  after: FuelBreakdown | null | undefined,
): boolean {
  if (!before || !after) {
    return !before && !after;
  }

  return (
    (before.contingencyType ?? null) === (after.contingencyType ?? null) &&
    FUEL_TONS.every((field) =>
      sameTons(before[field] as number | null, after[field] as number | null),
    )
  );
}

function sameSplit(
  before: PassengerCounts | null | undefined,
  after: PassengerCounts | null | undefined,
): boolean {
  if (!after) {
    return true;
  }

  const cabins = new Set([...Object.keys(before ?? {}), ...Object.keys(after)]);

  return [...cabins].every(
    (cabin) => (before?.[cabin] ?? 0) === (after[cabin] ?? 0),
  );
}

function samePassengers(before: Loadsheet, after: Loadsheet): boolean {
  return (
    before.passengers === after.passengers &&
    sameSplit(before.passengersByCabin, after.passengersByCabin)
  );
}

export function loadsheetsMatch(
  current: Loadsheet,
  proposed: Loadsheet,
): boolean {
  return (
    current.flightCrew.pilots === proposed.flightCrew.pilots &&
    current.flightCrew.reliefPilots === proposed.flightCrew.reliefPilots &&
    current.flightCrew.cabinCrew === proposed.flightCrew.cabinCrew &&
    samePassengers(current, proposed) &&
    (current.passengerMass ?? null) === (proposed.passengerMass ?? null) &&
    sameTons(current.cargo, proposed.cargo) &&
    sameTons(current.payload, proposed.payload) &&
    sameTons(current.zeroFuelWeight, proposed.zeroFuelWeight) &&
    sameTons(current.blockFuel, proposed.blockFuel) &&
    sameFuel(current.fuel, proposed.fuel)
  );
}

export function manifestRedraws(
  previous: Loadsheet | null,
  next: Loadsheet,
): ManifestRedraws {
  if (previous === null) {
    return { passengerList: true, cargoManifest: true };
  }

  const passengerList = !samePassengers(previous, next);

  return {
    passengerList,
    cargoManifest:
      passengerList ||
      !sameTons(previous.cargo, next.cargo) ||
      !sameTons(previous.payload, next.payload),
  };
}

export function proposeLoadsheet(
  planned: Loadsheet,
  current: Loadsheet | null,
  seats: number | null,
): Loadsheet {
  return seatPassengersKeepingWeights(
    { ...planned, flightCrew: current?.flightCrew ?? planned.flightCrew },
    seats,
  );
}

function tons(value: number | null | undefined): number | null {
  return value === null || value === undefined ? null : roundToTons(value);
}

export function describeLoadsheetChange(proposal: {
  current: (Loadsheet & { revision: number }) | null;
  replacesOperationsRevision: boolean;
  proposed: Loadsheet;
  plannedPassengers: number;
  seats: number | null;
  applies: boolean;
}): LoadsheetChange | null {
  const { current, proposed, seats, applies } = proposal;

  if (current !== null && loadsheetsMatch(current, proposed)) {
    return null;
  }

  const redraws = manifestRedraws(current, proposed);

  return {
    applies,
    currentRevision: current?.revision ?? null,
    nextRevision: applies ? (current?.revision ?? 0) + 1 : null,
    replacesOperationsRevision: proposal.replacesOperationsRevision,
    passengers: {
      before: current?.passengers ?? null,
      after: proposed.passengers,
    },
    plannedPassengers: proposal.plannedPassengers,
    seats,
    cappedAtSeats: exceedsSeats(proposal.plannedPassengers, seats),
    cargo: { before: tons(current?.cargo), after: tons(proposed.cargo) },
    payload: { before: tons(current?.payload), after: tons(proposed.payload) },
    zeroFuelWeight: {
      before: tons(current?.zeroFuelWeight),
      after: tons(proposed.zeroFuelWeight),
    },
    blockFuel: {
      before: tons(current?.blockFuel),
      after: tons(proposed.blockFuel),
    },
    redrawsPassengerList: applies && redraws.passengerList,
    redrawsCargoManifest: applies && redraws.cargoManifest,
  };
}
