import {
  NotFoundError,
  UnprocessableError,
} from '../../../../core/errors/domain-error';

export class GroundDetailNotFoundError extends NotFoundError {
  constructor() {
    super('No ground detail has been imported for this airport.');
  }
}

export class GroundElementNotFoundError extends NotFoundError {
  constructor(elementId: string) {
    super(`The imported ground detail holds no such element: ${elementId}.`);
  }
}

export class GroundCorrectionNotFoundError extends NotFoundError {
  constructor() {
    super('Ground correction with given id does not exist.');
  }
}

export class GroundLinesDoNotFitError extends UnprocessableError {
  constructor() {
    super(
      'A corrected element keeps its shape: a point stays one position, and a line or an outline keeps its parts.',
    );
  }
}
