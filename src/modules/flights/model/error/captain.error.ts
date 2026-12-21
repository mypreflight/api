import {
  ForbiddenError,
  UnprocessableError,
} from '../../../../core/errors/domain-error';

export class CaptainMustBePilotError extends UnprocessableError {
  constructor() {
    super('Only a pilot can be the captain of a flight.');
  }
}

export class InvalidStatusToAssignCaptainError extends UnprocessableError {
  constructor() {
    super('Cannot assign a captain. Flight is not in ready status.');
  }
}

export class FlightAwaitsCaptainError extends UnprocessableError {
  constructor() {
    super(
      'Cannot check in for flight, because Operations have not assigned it a captain yet.',
    );
  }
}

export class FlightAssignedToAnotherCaptainError extends ForbiddenError {
  constructor() {
    super(
      'Cannot check in for flight, because it is assigned to another captain.',
    );
  }
}
