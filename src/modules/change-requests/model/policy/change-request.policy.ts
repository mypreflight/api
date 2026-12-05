import { ChangeRequestStatus } from '../change-request.model';
import { ChangeRequestNotPendingError } from '../error/change-request.error';

export function assertCanDecideChangeRequest(
  status: ChangeRequestStatus,
): void {
  if (status !== ChangeRequestStatus.pending) {
    throw new ChangeRequestNotPendingError();
  }
}
