import { assertCanDecideChangeRequest } from './change-request.policy';
import { ChangeRequestStatus } from '../change-request.model';
import { ChangeRequestNotPendingError } from '../error/change-request.error';

describe('assertCanDecideChangeRequest', () => {
  it('decides a pending request', () => {
    expect(() =>
      assertCanDecideChangeRequest(ChangeRequestStatus.pending),
    ).not.toThrow();
  });

  it.each([
    ChangeRequestStatus.accepted,
    ChangeRequestStatus.rejected,
    ChangeRequestStatus.withdrawn,
  ])('refuses a request already %s', (status) => {
    expect(() => assertCanDecideChangeRequest(status)).toThrow(
      ChangeRequestNotPendingError,
    );
  });
});
