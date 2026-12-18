import { OSM_PULL_ATTEMPTS, OsmPullFailureReason } from '../osm-pull.model';
import {
  ProposedChange,
  ProposedResource,
  ProposedStatus,
} from '../osm-upgrade.model';
import { mayApplyWithoutReview, mayReadAgain } from './osm-upgrade.policy';

function change(status: ProposedStatus): ProposedChange {
  return {
    key: 'runway:09',
    resource: ProposedResource.Runway,
    label: '09',
    status,
    fields: [],
    requires: [],
  };
}

describe('OpenStreetMap upgrade policy', () => {
  it('reads again while OpenStreetMap is unavailable and reads are left', () => {
    const failure = { reason: OsmPullFailureReason.Unavailable, message: '' };

    expect(mayReadAgain(failure, 1)).toBe(true);
    expect(mayReadAgain(failure, OSM_PULL_ATTEMPTS - 1)).toBe(true);
    expect(mayReadAgain(failure, OSM_PULL_ATTEMPTS)).toBe(false);
  });

  it.each([
    OsmPullFailureReason.AerodromeNotFound,
    OsmPullFailureReason.TooLarge,
  ])(
    'never reads again when the airport itself is the problem (%s)',
    (reason) => {
      expect(mayReadAgain({ reason, message: '' }, 1)).toBe(false);
    },
  );

  it.each([ProposedStatus.Added, ProposedStatus.Updated])(
    'applies an %s record without review',
    (status) => {
      expect(mayApplyWithoutReview(change(status))).toBe(true);
    },
  );

  it.each([ProposedStatus.Removed, ProposedStatus.NotChanged])(
    'leaves a %s record for a reviewer',
    (status) => {
      expect(mayApplyWithoutReview(change(status))).toBe(false);
    },
  );
});
