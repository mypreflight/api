import { ProposedChange, ProposedStatus } from '../osm-upgrade.model';

export function mayApplyWithoutReview(change: ProposedChange): boolean {
  return (
    change.status === ProposedStatus.Added ||
    change.status === ProposedStatus.Updated
  );
}
