import { FlightStatus } from '../flight.model';
import {
  assertCanAssignCaptain,
  assertMayCaptain,
  assertMayCheckIn,
} from './captain.policy';
import {
  CaptainMustBePilotError,
  FlightAssignedToAnotherCaptainError,
  FlightAwaitsCaptainError,
  InvalidStatusToAssignCaptainError,
} from '../error/captain.error';

const RICK = 'fcf6f4bc-290d-43a9-843c-409cd47e143d';
const MICHAEL = '2ba1b5f5-2b8a-4b4c-9a0c-5f4d0f3b7e11';

describe('captain policy', () => {
  it('lets only a pilot captain a flight', () => {
    expect(() => assertMayCaptain(true)).not.toThrow();
    expect(() => assertMayCaptain(false)).toThrow(CaptainMustBePilotError);
  });

  it('assigns a captain only while the flight is ready', () => {
    expect(() => assertCanAssignCaptain(FlightStatus.Ready)).not.toThrow();

    for (const status of [
      FlightStatus.Created,
      FlightStatus.CheckedIn,
      FlightStatus.Closed,
    ]) {
      expect(() => assertCanAssignCaptain(status)).toThrow(
        InvalidStatusToAssignCaptainError,
      );
    }
  });

  it('checks in only the captain the flight is assigned to', () => {
    expect(() => assertMayCheckIn(RICK, RICK)).not.toThrow();
    expect(() => assertMayCheckIn(RICK, MICHAEL)).toThrow(
      FlightAssignedToAnotherCaptainError,
    );
  });

  it('checks in nobody while the flight awaits a captain', () => {
    expect(() => assertMayCheckIn(null, RICK)).toThrow(
      FlightAwaitsCaptainError,
    );
  });
});
