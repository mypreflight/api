import { FlightStatus } from '../flight.model';
import {
  assertCanAssignPlannedRunways,
  assertCanImportFlight,
  assertCanRemoveFlight,
  assertCanReportFixFuel,
} from './flight.policy';
import {
  FixFuelReportedBeforeTakeoffError,
  InvalidStatusToAssignPlannedRunwaysError,
  InvalidStatusToReportFixFuelError,
  PilotHasFlightInProgressError,
  ScheduledFlightCannotBeRemovedError,
} from '../error/flight.error';

const LIFECYCLE = Object.values(FlightStatus);

describe('flight policy', () => {
  it('imports a flight only for a pilot with no flight in progress', () => {
    expect(() => assertCanImportFlight(null)).not.toThrow();
    expect(() => assertCanImportFlight('flight-1')).toThrow(
      PilotHasFlightInProgressError,
    );
  });

  it.each(LIFECYCLE)(
    'removes a flight only while it is created, here %s',
    (status) => {
      const check = () => assertCanRemoveFlight(status);

      if (status === FlightStatus.Created) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(ScheduledFlightCannotBeRemovedError);
      }
    },
  );

  it.each(LIFECYCLE)(
    'assigns the planned runways only until boarding finishes, here %s',
    (status) => {
      const check = () => assertCanAssignPlannedRunways(status);
      const open = [
        FlightStatus.Created,
        FlightStatus.Ready,
        FlightStatus.CheckedIn,
        FlightStatus.BoardingStarted,
      ];

      if (open.includes(status)) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(InvalidStatusToAssignPlannedRunwaysError);
      }
    },
  );

  it('accepts fix fuel in cruise only from takeoff onwards', () => {
    const takeoffTime = new Date('2025-01-01T13:00:00.000Z');
    const beforeTakeoff = new Date('2025-01-01T12:59:59.000Z');

    expect(() =>
      assertCanReportFixFuel(FlightStatus.InCruise, takeoffTime, takeoffTime),
    ).not.toThrow();
    expect(() =>
      assertCanReportFixFuel(FlightStatus.InCruise, takeoffTime, beforeTakeoff),
    ).toThrow(FixFuelReportedBeforeTakeoffError);
    expect(() =>
      assertCanReportFixFuel(FlightStatus.TaxiingIn, takeoffTime, takeoffTime),
    ).toThrow(InvalidStatusToReportFixFuelError);
  });
});
