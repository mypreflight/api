import {
  ConflictError,
  ForbiddenError,
  UnprocessableError,
} from '../../../../core/errors/domain-error';

export class InvalidStatusToUpdateFlightPlanError extends UnprocessableError {
  constructor() {
    super(
      'Cannot update the flight plan from SimBrief, because the flight has left its stand.',
    );
  }
}

export class FlightPlanNotFollowedError extends UnprocessableError {
  constructor() {
    super(
      'The flight plan is not followed in SimBrief, because the flight was not imported from SimBrief or was imported before plan updates were followed.',
    );
  }
}

export class ImporterSimbriefAccountNotConnectedError extends UnprocessableError {
  constructor() {
    super(
      'Cannot check SimBrief for a newer flight plan, because the account the flight was imported with is no longer connected to SimBrief.',
    );
  }
}

export class FlightPlanRevisionReviewableByCaptainOrOperationsError extends ForbiddenError {
  constructor() {
    super(
      "Only the flight's captain or Operations can review its flight plan revisions.",
    );
  }
}

export class FlightPlanRevisionNotPendingError extends ConflictError {
  constructor() {
    super(
      'The flight plan revision is no longer waiting for a decision, because it was accepted, rejected or replaced by a newer one.',
    );
  }
}
