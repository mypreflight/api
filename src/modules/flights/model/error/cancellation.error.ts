import {
  ForbiddenError,
  NotFoundError,
  UnprocessableError,
} from '../../../../core/errors/domain-error';

export class InvalidStatusToCancelFlightError extends UnprocessableError {
  constructor() {
    super('A flight can only be cancelled from check-in until landing.');
  }
}

export class OnlyCaptainCanCancelFlightError extends ForbiddenError {
  constructor() {
    super('Only the captain or operations can cancel this flight.');
  }
}

export class OwnFlightCannotBeFlownAgainError extends UnprocessableError {
  constructor() {
    super(
      'Only a flight operations planned can be put back on the schedule. Import the plan again instead.',
    );
  }
}

export class FlightCancellationNotFoundError extends NotFoundError {
  constructor() {
    super('This flight was not cancelled.');
  }
}

export class FlightCancellationNotVisibleError extends ForbiddenError {
  constructor() {
    super(
      'Only the captain or operations can see why this flight was cancelled.',
    );
  }
}
