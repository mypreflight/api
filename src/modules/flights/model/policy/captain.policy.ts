import { FlightStatus } from '../flight.model';
import { assertWithin } from './lifecycle.policy';
import {
  CaptainMustBePilotError,
  FlightAssignedToAnotherCaptainError,
  FlightAwaitsCaptainError,
  InvalidStatusToAssignCaptainError,
} from '../error/captain.error';

export function assertMayCaptain(isPilot: boolean): void {
  if (!isPilot) {
    throw new CaptainMustBePilotError();
  }
}

export function assertCanAssignCaptain(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.Ready, until: FlightStatus.CheckedIn },
    InvalidStatusToAssignCaptainError,
  );
}

export function assertMayCheckIn(
  captainId: string | null,
  pilotId: string,
): void {
  if (captainId === null) {
    throw new FlightAwaitsCaptainError();
  }

  if (captainId !== pilotId) {
    throw new FlightAssignedToAnotherCaptainError();
  }
}
