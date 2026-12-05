import { FlightStatus } from '../flight.model';
import { assertWithin } from './lifecycle.policy';
import {
  ActiveEmergencyAlreadyExistsError,
  EmergencyAlreadyResolvedError,
  InvalidStatusToDeclareEmergencyError,
} from '../error/emergency.error';

export function assertCanDeclareEmergency(
  status: FlightStatus,
  hasUnresolvedEmergency: boolean,
): void {
  assertWithin(
    status,
    { from: FlightStatus.TaxiingOut, until: FlightStatus.OnBlock },
    InvalidStatusToDeclareEmergencyError,
  );

  if (hasUnresolvedEmergency) {
    throw new ActiveEmergencyAlreadyExistsError();
  }
}

export function assertCanChangeEmergency(resolvedAt: Date | null): void {
  if (resolvedAt !== null) {
    throw new EmergencyAlreadyResolvedError();
  }
}
