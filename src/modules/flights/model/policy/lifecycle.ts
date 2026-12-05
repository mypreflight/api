import { FlightStatus } from '../flight.model';

export type StatusWindow = {
  from: FlightStatus;
  until: FlightStatus;
};

export type StatusError = new () => Error;

const LIFECYCLE: readonly FlightStatus[] = [
  FlightStatus.Created,
  FlightStatus.Ready,
  FlightStatus.CheckedIn,
  FlightStatus.BoardingStarted,
  FlightStatus.BoardingFinished,
  FlightStatus.TaxiingOut,
  FlightStatus.InCruise,
  FlightStatus.TaxiingIn,
  FlightStatus.OnBlock,
  FlightStatus.OffboardingStarted,
  FlightStatus.OffboardingFinished,
  FlightStatus.Closed,
];

function hasReached(status: FlightStatus, milestone: FlightStatus): boolean {
  return LIFECYCLE.indexOf(status) >= LIFECYCLE.indexOf(milestone);
}

export function isWithin(status: FlightStatus, window: StatusWindow): boolean {
  return hasReached(status, window.from) && !hasReached(status, window.until);
}

export function assertWithin(
  status: FlightStatus,
  window: StatusWindow,
  error: StatusError,
): void {
  if (!isWithin(status, window)) {
    throw new error();
  }
}
