import {
  assertCanDecideChangeRequest,
  gsxMayPropose,
} from './change-request.policy';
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

describe('gsxMayPropose', () => {
  it('proposes a field GSX has never proposed for the record', () => {
    expect(gsxMayPropose('maxWingspan', [])).toBe(true);
    expect(gsxMayPropose('maxWingspan', [{ bridge: 'yes' }])).toBe(true);
  });

  it('never proposes a field GSX proposed for the record before', () => {
    expect(gsxMayPropose('maxWingspan', [{ maxWingspan: 82 }])).toBe(false);
    expect(
      gsxMayPropose('coordinates', [
        { bridge: 'yes' },
        { coordinates: { latitude: 51.47, longitude: -0.49 } },
      ]),
    ).toBe(false);
  });
});
