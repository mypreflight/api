import {
  ConflictError,
  NotFoundError,
} from '../../../../core/errors/domain-error';

export class CabinLayoutNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`Cabin layout ${id} does not exist.`);
  }
}

export class SeatPositionsWithdrawnError extends ConflictError {
  constructor(layoutId: string, revision: number) {
    super(
      `AeroLOPA no longer publishes where the seats of ${layoutId} are, so revision ${revision} keeps its drawing.`,
    );
  }
}
