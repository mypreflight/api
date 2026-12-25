import {
  BadRequestError,
  ForbiddenError,
  UnauthorizedError,
} from '../../../../core/errors/domain-error';

export class ListingByCaptainRequiresSignInError extends UnauthorizedError {
  constructor() {
    super('Sign in to list flights by their captain.');
  }
}

export class CannotListByCaptainError extends ForbiddenError {
  constructor() {
    super('Only Operations and admins can list flights by their captain.');
  }
}

export class ScheduledDaysReversedError extends BadRequestError {
  constructor() {
    super('The first scheduled day must not be after the last one.');
  }
}
