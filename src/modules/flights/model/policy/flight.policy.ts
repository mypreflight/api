import { FlightStatus, StatusWindow } from '../flight.model';
import { AirportType } from '../../../airports/model/airport.model';
import { assertWithin, statusesWithin } from './lifecycle.policy';
import { exceedsSeats } from '../calculation/loadsheet.calculation';
import {
  FixFuelReportedBeforeTakeoffError,
  InvalidStatusToAssignPlannedRunwaysError,
  InvalidStatusToChangeServiceTypeError,
  InvalidStatusToReportFixFuelError,
  InvalidStatusToUpdateArrivalParkingPositionError,
  InvalidStatusToUpdateArrivalRunwayError,
  InvalidStatusToUpdateAtcCallsignError,
  InvalidStatusToUpdateDepartureParkingPositionError,
  InvalidStatusToUpdateDepartureRunwayError,
  PilotHasFlightInProgressError,
  ScheduledFlightCannotBeRemovedError,
  SimbriefPlanAboveSeatCapacityNotAcceptedError,
  SimbriefPlanAboveSeatCapacityRefusedError,
} from '../error/flight.error';

export function assertCanImportFlight(pilotFlightId: string | null): void {
  if (pilotFlightId !== null) {
    throw new PilotHasFlightInProgressError();
  }
}

export function assertCanImportPassengers(
  passengers: number,
  seats: number | null,
  refusedAboveSeats: boolean,
  acceptedAboveSeats: boolean,
): void {
  if (!exceedsSeats(passengers, seats)) {
    return;
  }

  if (refusedAboveSeats) {
    throw new SimbriefPlanAboveSeatCapacityRefusedError(passengers, seats);
  }

  if (!acceptedAboveSeats) {
    throw new SimbriefPlanAboveSeatCapacityNotAcceptedError(passengers, seats);
  }
}

export function assertCanChangeServiceType(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.Ready },
    InvalidStatusToChangeServiceTypeError,
  );
}

export function assertCanRemoveFlight(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.Ready },
    ScheduledFlightCannotBeRemovedError,
  );
}

export function assertCanChangeDepartureParkingPosition(
  status: FlightStatus,
): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.BoardingStarted },
    InvalidStatusToUpdateDepartureParkingPositionError,
  );
}

export function mayFillDepartureParkingPositionFromGsx(
  status: FlightStatus,
): boolean {
  return statusesWithin({
    from: FlightStatus.Created,
    until: FlightStatus.BoardingStarted,
  }).includes(status);
}

const PLANNED_RUNWAYS_WINDOW: StatusWindow = {
  from: FlightStatus.Created,
  until: FlightStatus.BoardingFinished,
};

/** The statuses in which a flight still takes the runways its plan names. */
export const TAKES_PLANNED_RUNWAYS = statusesWithin(PLANNED_RUNWAYS_WINDOW);

export function assertCanAssignPlannedRunways(status: FlightStatus): void {
  assertWithin(
    status,
    PLANNED_RUNWAYS_WINDOW,
    InvalidStatusToAssignPlannedRunwaysError,
  );
}

export function assertCanChangeAtcCallsign(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.InCruise },
    InvalidStatusToUpdateAtcCallsignError,
  );
}

export function assertCanChangeDepartureRunway(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.InCruise },
    InvalidStatusToUpdateDepartureRunwayError,
  );
}

export function assertCanChangeArrivalRunway(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.TaxiingIn },
    InvalidStatusToUpdateArrivalRunwayError,
  );
}

export function assertCanChangeArrivalParkingPosition(
  status: FlightStatus,
): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.OnBlock },
    InvalidStatusToUpdateArrivalParkingPositionError,
  );
}

export function mayProposeParkingPositionFromGsx(
  status: FlightStatus,
  airportType: AirportType,
  isDiversionDeclared: boolean,
): boolean {
  if (airportType === AirportType.Departure) {
    return statusesWithin({
      from: FlightStatus.CheckedIn,
      until: FlightStatus.TaxiingOut,
    }).includes(status);
  }

  if (airportType === AirportType.Destination) {
    return (
      !isDiversionDeclared &&
      statusesWithin({
        from: FlightStatus.OnBlock,
        until: FlightStatus.Closed,
      }).includes(status)
    );
  }

  return false;
}

export function assertCanReportFixFuel(
  status: FlightStatus,
  takeoffTime: Date | null,
  reportedAt: Date,
): void {
  assertWithin(
    status,
    { from: FlightStatus.InCruise, until: FlightStatus.TaxiingIn },
    InvalidStatusToReportFixFuelError,
  );

  if (takeoffTime && reportedAt < takeoffTime) {
    throw new FixFuelReportedBeforeTakeoffError();
  }
}

export function mayFillArrivalParkingPositionFromGsx(
  status: FlightStatus,
  isDiversionDeclared: boolean,
): boolean {
  return (
    !isDiversionDeclared &&
    statusesWithin({
      from: FlightStatus.OnBlock,
      until: FlightStatus.Closed,
    }).includes(status)
  );
}
