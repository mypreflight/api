import { FlightStatus } from '../flight.model';
import { assertWithin } from './lifecycle.policy';
import {
  FlightCancellationNotVisibleError,
  InvalidStatusToCancelFlightError,
  OnlyCaptainCanCancelFlightError,
  OwnFlightCannotBeFlownAgainError,
} from '../error/cancellation.error';

export function assertCanCancelFlight(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.CheckedIn, until: FlightStatus.TaxiingIn },
    InvalidStatusToCancelFlightError,
  );
}

export function assertMayCancelFlight(
  isCaptain: boolean,
  isOperations: boolean,
): void {
  if (!isCaptain && !isOperations) {
    throw new OnlyCaptainCanCancelFlightError();
  }
}

export function assertCanFlyAgain(isPlannedByOperations: boolean): void {
  if (!isPlannedByOperations) {
    throw new OwnFlightCannotBeFlownAgainError();
  }
}

export function assertMaySeeCancellation(
  isCaptain: boolean,
  isOperations: boolean,
): void {
  if (!isCaptain && !isOperations) {
    throw new FlightCancellationNotVisibleError();
  }
}
