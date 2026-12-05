import { FlightStatus } from '../flight.model';
import { assertWithin } from './lifecycle.policy';
import {
  ActiveDiversionAlreadyExistsError,
  InvalidStatusToReportDiversionError,
} from '../error/diversion.error';

export function assertCanReportDiversion(
  status: FlightStatus,
  hasActiveDiversion: boolean,
): void {
  if (hasActiveDiversion) {
    throw new ActiveDiversionAlreadyExistsError();
  }

  assertCanUpdateDiversion(status);
}

export function assertCanUpdateDiversion(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.TaxiingOut, until: FlightStatus.TaxiingIn },
    InvalidStatusToReportDiversionError,
  );
}
