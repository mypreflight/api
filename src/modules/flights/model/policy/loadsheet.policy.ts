import { FlightStatus } from '../flight.model';
import { Loadsheet } from '../loadsheet.model';
import {
  plannedPassengerMass,
  roundToTons,
} from '../calculation/loadsheet.calculation';
import { assertWithin, statusesWithin } from './lifecycle.policy';
import {
  InconsistentFuelBlockError,
  InconsistentPassengerBreakdownError,
  InvalidStatusToUpdateLoadsheetError,
  NoPreliminaryLoadsheetToAcceptError,
  NoPreliminaryLoadsheetToRegenerateError,
  PayloadBelowLoadError,
} from '../error/flight.error';

export function assertCanUpdatePreliminaryLoadsheet(
  status: FlightStatus,
): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.BoardingFinished },
    InvalidStatusToUpdateLoadsheetError,
  );
}

export function isManifestRedrawnUnderCaptain(status: FlightStatus): boolean {
  return statusesWithin({
    from: FlightStatus.CheckedIn,
    until: FlightStatus.BoardingFinished,
  }).includes(status);
}

export function assertFinalLoadsheetAvailable(
  loadsheet: Loadsheet | null,
): asserts loadsheet is Loadsheet {
  if (loadsheet === null) {
    throw new NoPreliminaryLoadsheetToAcceptError();
  }
}

export function assertFuelBreakdownConsistent(loadsheet: Loadsheet): void {
  if (!loadsheet.fuel) {
    return;
  }

  if (roundToTons(loadsheet.fuel.block) !== roundToTons(loadsheet.blockFuel)) {
    throw new InconsistentFuelBlockError();
  }
}

export function assertPassengerBreakdownConsistent(loadsheet: Loadsheet): void {
  const breakdown = loadsheet.passengersByCabin;

  if (!breakdown) {
    return;
  }

  const seated = Object.values(breakdown).reduce(
    (sum, count) => sum + count,
    0,
  );

  if (seated !== loadsheet.passengers) {
    throw new InconsistentPassengerBreakdownError();
  }
}

export function assertPayloadAccountsForLoad(loadsheet: Loadsheet): void {
  const payloadKg = Math.round(loadsheet.payload * 1000);
  const requiredKg = Math.round(
    loadsheet.cargo * 1000 +
      loadsheet.passengers * plannedPassengerMass(loadsheet),
  );

  if (payloadKg < requiredKg) {
    throw new PayloadBelowLoadError(payloadKg, requiredKg);
  }
}

export function assertPreliminaryLoadsheetToRegenerate(
  loadsheet: Loadsheet | null,
): asserts loadsheet is Loadsheet {
  if (loadsheet === null) {
    throw new NoPreliminaryLoadsheetToRegenerateError();
  }
}
