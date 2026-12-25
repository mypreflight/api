import { UserRole } from '../../../users/model/user-role.model';
import {
  CannotListByCaptainError,
  ListingByCaptainRequiresSignInError,
  ScheduledDaysReversedError,
} from '../error/flight-list.error';

const MAY_LIST_BY_CAPTAIN: readonly string[] = [
  UserRole.Operations,
  UserRole.Admin,
].map((role) => role.toLowerCase());

export function assertMayListByCaptain(role: string | null): void {
  if (role === null) {
    throw new ListingByCaptainRequiresSignInError();
  }

  if (!MAY_LIST_BY_CAPTAIN.includes(role)) {
    throw new CannotListByCaptainError();
  }
}

// Both are YYYY-MM-DD, so text order is day order
export function assertScheduledDaysInOrder(
  from: string | undefined,
  to: string | undefined,
): void {
  if (from !== undefined && to !== undefined && from > to) {
    throw new ScheduledDaysReversedError();
  }
}
