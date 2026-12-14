import { FlightStatus } from '../flight.model';
import {
  assertCanAssignPlannedRunways,
  assertCanImportFlight,
  assertCanImportPassengers,
  assertCanRemoveFlight,
  assertCanReportFixFuel,
  mayFillArrivalParkingPositionFromGsx,
  mayFillDepartureParkingPositionFromGsx,
  mayProposeParkingPositionFromGsx,
} from './flight.policy';
import { AirportType } from '../../../airports/model/airport.model';
import {
  FixFuelReportedBeforeTakeoffError,
  InvalidStatusToAssignPlannedRunwaysError,
  InvalidStatusToReportFixFuelError,
  PilotHasFlightInProgressError,
  ScheduledFlightCannotBeRemovedError,
  SimbriefPlanAboveSeatCapacityNotAcceptedError,
  SimbriefPlanAboveSeatCapacityRefusedError,
} from '../error/flight.error';

const LIFECYCLE = Object.values(FlightStatus);

describe('flight policy', () => {
  it('imports a flight only for a pilot with no flight in progress', () => {
    expect(() => assertCanImportFlight(null)).not.toThrow();
    expect(() => assertCanImportFlight('flight-1')).toThrow(
      PilotHasFlightInProgressError,
    );
  });

  describe('importing more passengers than seats', () => {
    const plan = {
      passengers: 200,
      seats: 180,
      refusedAboveSeats: false,
      acceptedAboveSeats: false,
    };

    it('imports a plan that fits the cabin', () => {
      expect(() =>
        assertCanImportPassengers({ ...plan, passengers: 180 }),
      ).not.toThrow();
    });

    it('imports a plan for an aircraft without a cabin layout', () => {
      expect(() =>
        assertCanImportPassengers({ ...plan, seats: null }),
      ).not.toThrow();
    });

    it('imports a plan that gives no passenger count', () => {
      expect(() =>
        assertCanImportPassengers({ ...plan, passengers: Number.NaN }),
      ).not.toThrow();
    });

    it('asks to accept a plan with more passengers than seats', () => {
      expect(() => assertCanImportPassengers(plan)).toThrow(
        new SimbriefPlanAboveSeatCapacityNotAcceptedError(200, 180),
      );
    });

    it('imports an accepted plan with more passengers than seats', () => {
      expect(() =>
        assertCanImportPassengers({ ...plan, acceptedAboveSeats: true }),
      ).not.toThrow();
    });

    it('refuses such a plan for a pilot who refuses them, accepted or not', () => {
      expect(() =>
        assertCanImportPassengers({
          ...plan,
          refusedAboveSeats: true,
          acceptedAboveSeats: true,
        }),
      ).toThrow(new SimbriefPlanAboveSeatCapacityRefusedError(200, 180));
    });

    it('lets a pilot who refuses such plans import one that fits', () => {
      expect(() =>
        assertCanImportPassengers({
          ...plan,
          passengers: 180,
          refusedAboveSeats: true,
        }),
      ).not.toThrow();
    });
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

  it.each(LIFECYCLE)(
    'lets GSX fill the departure stand only until boarding starts, here %s',
    (status) => {
      const open = [
        FlightStatus.Created,
        FlightStatus.Ready,
        FlightStatus.CheckedIn,
      ];

      expect(mayFillDepartureParkingPositionFromGsx(status)).toBe(
        open.includes(status),
      );
    },
  );

  it.each(LIFECYCLE)(
    'lets GSX fill the arrival stand only from on-block until closing, here %s',
    (status) => {
      const open = [
        FlightStatus.OnBlock,
        FlightStatus.OffboardingStarted,
        FlightStatus.OffboardingFinished,
      ];

      expect(mayFillArrivalParkingPositionFromGsx(status, false)).toBe(
        open.includes(status),
      );
      expect(mayFillArrivalParkingPositionFromGsx(status, true)).toBe(false);
    },
  );

  it.each(LIFECYCLE)(
    'lets GSX propose stand data only while the aircraft stands parked, here %s',
    (status) => {
      const atDeparture = [
        FlightStatus.CheckedIn,
        FlightStatus.BoardingStarted,
        FlightStatus.BoardingFinished,
      ];
      const atDestination = [
        FlightStatus.OnBlock,
        FlightStatus.OffboardingStarted,
        FlightStatus.OffboardingFinished,
      ];

      expect(
        mayProposeParkingPositionFromGsx(status, AirportType.Departure, false),
      ).toBe(atDeparture.includes(status));
      expect(
        mayProposeParkingPositionFromGsx(
          status,
          AirportType.Destination,
          false,
        ),
      ).toBe(atDestination.includes(status));
      expect(
        mayProposeParkingPositionFromGsx(status, AirportType.Destination, true),
      ).toBe(false);
      expect(
        mayProposeParkingPositionFromGsx(
          status,
          AirportType.DestinationAlternate,
          false,
        ),
      ).toBe(false);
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
