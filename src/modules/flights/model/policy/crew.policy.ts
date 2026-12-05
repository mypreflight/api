import { FlightStatus } from '../flight.model';
import { assertWithin } from './lifecycle.policy';
import { InvalidStatusToModifyCrewError } from '../error/flight.error';

export function assertCanModifyCrew(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.BoardingFinished },
    InvalidStatusToModifyCrewError,
  );
}
