import {
  ProposedChange,
  ProposedResource,
  ProposedStatus,
} from '../osm-upgrade.model';
import { mayApplyWithoutReview } from './osm-upgrade.policy';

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
