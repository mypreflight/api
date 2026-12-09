import { ConflictError } from '../../../../core/errors/domain-error';

export class AbandonedFlightHasMovedOnError extends ConflictError {
  constructor() {
    super('The flight has moved on since it was found left unattended.');
  }
}
