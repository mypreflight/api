import { FlightStatus, StatusWindow } from '../flight.model';
import { assertWithin } from './lifecycle.policy';
import { AbandonedFlightHasMovedOnError } from '../error/abandoned-flight.error';

export const NOT_BOARDED: StatusWindow = {
  from: FlightStatus.CheckedIn,
  until: FlightStatus.BoardingStarted,
};

export const UNFINISHED: StatusWindow = {
  from: FlightStatus.BoardingStarted,
  until: FlightStatus.TaxiingIn,
};

export const NOT_ON_BLOCK: StatusWindow = {
  from: FlightStatus.TaxiingIn,
  until: FlightStatus.OnBlock,
};

export const UNCLOSED: StatusWindow = {
  from: FlightStatus.OnBlock,
  until: FlightStatus.Closed,
};

export function assertStillNotBoarded(status: FlightStatus): void {
  assertWithin(status, NOT_BOARDED, AbandonedFlightHasMovedOnError);
}

export function assertStillUnfinished(status: FlightStatus): void {
  assertWithin(status, UNFINISHED, AbandonedFlightHasMovedOnError);
}

export function assertStillNotOnBlock(status: FlightStatus): void {
  assertWithin(status, NOT_ON_BLOCK, AbandonedFlightHasMovedOnError);
}

export function assertCanCloseAutomatically(status: FlightStatus): void {
  assertWithin(status, UNCLOSED, AbandonedFlightHasMovedOnError);
}
