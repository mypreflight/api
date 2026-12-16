import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  UnprocessableError,
} from '../../../../core/errors/domain-error';

export class OwnFlightsRequireSignInError extends UnauthorizedError {
  constructor() {
    super('Sign in to list your own flights.');
  }
}

export class FlightNotFoundError extends NotFoundError {
  constructor() {
    super('Flight with given ID not found.');
  }
}

export class FlightDoesNotExistError extends NotFoundError {
  constructor() {
    super('Flight with given id does not exist.');
  }
}

export class FlightWithIdDoesNotExistError extends NotFoundError {
  constructor() {
    super('Flight with given ID does not exist.');
  }
}

export class FlightOfpNotFoundError extends NotFoundError {
  constructor() {
    super('Flight with given id does not exist or no OFP for flight');
  }
}

export class InvalidStatusToUpdateDepartureParkingPositionError extends UnprocessableError {
  constructor() {
    super(
      'Cannot update departure parking position, because boarding has started.',
    );
  }
}

export class InvalidStatusToUpdateDepartureRunwayError extends UnprocessableError {
  constructor() {
    super('Cannot update departure runway after takeoff.');
  }
}

export class InvalidStatusToAssignPlannedRunwaysError extends UnprocessableError {
  constructor() {
    super('Cannot assign the planned runways after boarding has finished.');
  }
}

export class InvalidStatusToUpdateAtcCallsignError extends UnprocessableError {
  constructor() {
    super('Cannot update ATC callsign after takeoff.');
  }
}

export class InvalidStatusToUpdateArrivalParkingPositionError extends UnprocessableError {
  constructor() {
    super(
      'Cannot update arrival parking position after on-block was reported.',
    );
  }
}

export class InvalidStatusToUpdateArrivalRunwayError extends UnprocessableError {
  constructor() {
    super('Cannot update arrival runway after taxiing in.');
  }
}

export class InvalidStatusToPredictOffBlockError extends UnprocessableError {
  constructor() {
    super(
      'Cannot update predicted off-block time after flight has reported off-block.',
    );
  }
}

export class InvalidStatusToPredictTakeoffError extends UnprocessableError {
  constructor() {
    super(
      'Cannot update predicted takeoff time after flight has reported takeoff.',
    );
  }
}

export class InvalidStatusToPredictArrivalError extends UnprocessableError {
  constructor() {
    super(
      'Cannot update predicted arrival time after flight has reported arrival.',
    );
  }
}

export class InvalidStatusToPredictOnBlockError extends UnprocessableError {
  constructor() {
    super(
      'Cannot update predicted on-block time after flight has reported on-block.',
    );
  }
}

export class InvalidStatusToModifyCrewError extends UnprocessableError {
  constructor() {
    super('Cannot assign or unassign crew after boarding has finished.');
  }
}

export class InconsistentPassengerBreakdownError extends UnprocessableError {
  constructor() {
    super('Passenger breakdown must sum to the total passenger count.');
  }
}

export class InconsistentFuelBlockError extends UnprocessableError {
  constructor() {
    super('Fuel breakdown block must equal the loadsheet block fuel.');
  }
}

export class PayloadBelowLoadError extends UnprocessableError {
  constructor(payloadKg: number, requiredKg: number) {
    super(
      `Payload of ${payloadKg} kg cannot carry ${requiredKg} kg of cargo and passengers.`,
    );
  }
}

export class InvalidStatusToCloseFlightError extends UnprocessableError {
  constructor() {
    super('Cannot close flight that is not off boarded.');
  }
}

export class FlightAircraftNotFoundError extends NotFoundError {
  constructor() {
    super('Aircraft assigned to this flight does not exist.');
  }
}

export class DepartureAirportNotFoundError extends NotFoundError {
  constructor() {
    super('Departure airport on this flight does not exist.');
  }
}

export class DestinationAirportNotFoundError extends NotFoundError {
  constructor() {
    super('Destination airport on this flight does not exist.');
  }
}

export class AlternateAirportNotFoundError extends NotFoundError {
  constructor() {
    super('Alternate airport on this flight does not exist.');
  }
}

export class OperatorForAircraftNotFoundError extends NotFoundError {
  constructor() {
    super('Cannot find operator declared in the request.');
  }
}

export class DestinationAirportSameAsDepartureAirportError extends BadRequestError {
  constructor() {
    super('Departure and destination airports must be different.');
  }
}

export class ScheduledFlightCannotBeRemovedError extends BadRequestError {
  constructor() {
    super('Flight that has been scheduled cannot be removed.');
  }
}

export class SimbriefIdNotConnectedError extends BadRequestError {
  constructor() {
    super('User has not connected SimBrief ID.');
  }
}

export class SimbriefPlanWithoutAircraftError extends UnprocessableError {
  constructor() {
    super(
      'The SimBrief plan does not name the aircraft registration and type.',
    );
  }
}

export class PilotHasFlightInProgressError extends ConflictError {
  constructor() {
    super(
      'A flight is already in progress. Close it before importing another plan.',
    );
  }
}

export class SimbriefPlanAboveSeatCapacityRefusedError extends UnprocessableError {
  constructor(passengers: number, seats: number) {
    super(
      `The SimBrief plan carries ${passengers} passengers, but the cabin of its aircraft seats ${seats}. Your settings refuse a plan with more passengers than seats.`,
    );
  }
}

export class SimbriefPlanAboveSeatCapacityNotAcceptedError extends ConflictError {
  constructor(passengers: number, seats: number) {
    super(
      `The SimBrief plan carries ${passengers} passengers, but the cabin of its aircraft seats ${seats}. Accept the plan to import it with ${seats} passengers on the passenger list and its weights as planned.`,
    );
  }
}

export class InvalidStatusToMarkAsReadyError extends UnprocessableError {
  constructor() {
    super('Cannot mark flight as ready. Flight is not in created status.');
  }
}

export class PreliminaryLoadsheetMissingError extends UnprocessableError {
  constructor() {
    super('Cannot mark flight as ready. Preliminary loadsheet is mandatory.');
  }
}

export class LoadsheetMissingError extends UnprocessableError {
  constructor() {
    super('Flight has no loadsheet.');
  }
}

export class LoadsheetRevisionConflictError extends ConflictError {
  constructor() {
    super('Loadsheet was revised concurrently. Retry with the current one.');
  }
}

export class InvalidStatusToChangeScheduleError extends UnprocessableError {
  constructor() {
    super('Cannot change flight schedule, because flight was marked as ready.');
  }
}

export class InvalidStatusToChangeServiceTypeError extends UnprocessableError {
  constructor() {
    super(
      'Cannot change flight service type, because flight was marked as ready.',
    );
  }
}

export class InvalidStatusToUpdateLoadsheetError extends UnprocessableError {
  constructor() {
    super(
      'Cannot update preliminary loadsheet, because boarding has finished.',
    );
  }
}

export class InvalidStatusToCheckInError extends UnprocessableError {
  constructor() {
    super('Cannot check in for flight, because flight is not ready.');
  }
}

export class GsxSourceRequiresTransponderError extends ForbiddenError {
  constructor() {
    super('Only the Transponder can report GSX as the source.');
  }
}

export class GsxAutomationDisabledError extends UnprocessableError {
  constructor() {
    super('GSX cannot do this, because its GSX setting is off.');
  }
}

export class GroundHandlingReportableByCaptainOnlyError extends ForbiddenError {
  constructor() {
    super("Only the flight's captain can report its ground handling progress.");
  }
}

export class InvalidStatusToReportBoardingProgressError extends UnprocessableError {
  constructor() {
    super(
      'Cannot report boarding progress for flight, because flight is not between check-in and off-block.',
    );
  }
}

export class InvalidStatusToReportDeboardingProgressError extends UnprocessableError {
  constructor() {
    super(
      'Cannot report deboarding progress for flight, because flight is not between on-block and closing.',
    );
  }
}

export class InvalidStatusToReportParkedStandError extends UnprocessableError {
  constructor() {
    super(
      'Cannot report the stand GSX parked the flight at, because flight is not between check-in and closing.',
    );
  }
}

export class InvalidStatusToReportTurnaroundServiceError extends UnprocessableError {
  constructor() {
    super(
      'Cannot report a turnaround service for flight, because flight is not between check-in and closing.',
    );
  }
}

export class TransponderStatusReportableByCaptainOnlyError extends ForbiddenError {
  constructor() {
    super("Only the flight's captain can report its Transponder status.");
  }
}

export class InvalidStatusToStartBoardingError extends UnprocessableError {
  constructor() {
    super('Cannot start boarding for flight, because flight is checked in.');
  }
}

export class InvalidStatusToFinishBoardingError extends UnprocessableError {
  constructor() {
    super(
      'Cannot finish boarding for flight, because flight has not started boarding.',
    );
  }
}

export class NoPreliminaryLoadsheetToAcceptError extends UnprocessableError {
  constructor() {
    super(
      'Cannot finish boarding. There is no preliminary loadsheet to accept.',
    );
  }
}

export class LoadsheetAboveSeatsError extends UnprocessableError {
  constructor(passengers: number, seats: number) {
    super(
      `Cannot accept the loadsheet as the final one. It plans ${passengers} passengers and the cabin has ${seats} seats. Edit it to finish boarding.`,
    );
  }
}

export class LoadsheetAboveCabinSeatsError extends UnprocessableError {
  constructor(cabin: string, passengers: number, seats: number) {
    super(
      `Cannot accept the loadsheet as the final one. It plans ${passengers} passengers in cabin "${cabin}", which has ${seats} seats. Edit it to finish boarding.`,
    );
  }
}

export class NoPreliminaryLoadsheetToRegenerateError extends UnprocessableError {
  constructor() {
    super(
      'Cannot regenerate passenger manifest. The flight has no preliminary loadsheet to seat the passengers from.',
    );
  }
}

export class InvalidStatusToReportOffBlockError extends UnprocessableError {
  constructor() {
    super('Cannot report off-block for flight that not finished boarding.');
  }
}

export class InvalidStatusToReportFixFuelError extends UnprocessableError {
  constructor() {
    super('Cannot report fuel for flight that is not in cruise.');
  }
}

export class FixFuelReportedBeforeTakeoffError extends UnprocessableError {
  constructor() {
    super('Cannot report fuel over a fix before the takeoff time.');
  }
}

export class RouteFixDoesNotExistError extends NotFoundError {
  constructor() {
    super('Fix with given ordinal does not exist on the planned route.');
  }
}

export class InvalidStatusToReportTakenOffError extends UnprocessableError {
  constructor() {
    super('Cannot report takeoff for flight that is not taxiing out.');
  }
}

export class InvalidStatusToReportArrivedError extends UnprocessableError {
  constructor() {
    super('Cannot report arrival for flight that is not in cruise.');
  }
}

export class InvalidStatusToReportOnBlockError extends UnprocessableError {
  constructor() {
    super('Cannot report on-block for flight that is not taxiing in.');
  }
}

export class InvalidStatusToStartOffboardingError extends UnprocessableError {
  constructor() {
    super('Cannot start offboarding for flight that is not reported on block.');
  }
}

export class InvalidStatusToFinishOffboardingError extends UnprocessableError {
  constructor() {
    super(
      'Cannot finish offboarding for flight that has not started offboarding.',
    );
  }
}

export class FlightChangedConcurrentlyError extends ConflictError {
  constructor() {
    super('Flight was changed by another request. Reload it and try again.');
  }
}
