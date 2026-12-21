import {
  ForbiddenError,
  UnprocessableError,
} from '../../../../core/errors/domain-error';

export class ProfileRecordingReportableByCaptainOnlyError extends ForbiddenError {
  constructor() {
    super("Only the flight's captain can report its profile recording.");
  }
}

export class ProfileRecordingReadableByCaptainOnlyError extends ForbiddenError {
  constructor() {
    super("Only the flight's captain can read its profile recording.");
  }
}

export class InvalidStatusToReportProfileRecordingError extends UnprocessableError {
  constructor() {
    super(
      'Cannot report a profile recording, because flight is not between check-in and closing.',
    );
  }
}
