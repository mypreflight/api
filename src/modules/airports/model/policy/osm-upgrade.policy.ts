import {
  AirportOsmPullFailure,
  OSM_PULL_ATTEMPTS,
  OsmPullFailureReason,
} from '../osm-pull.model';
import { ProposedChange, ProposedStatus } from '../osm-upgrade.model';

export function mayReadAgain(
  failure: AirportOsmPullFailure,
  attempt: number,
): boolean {
  return (
    failure.reason === OsmPullFailureReason.Unavailable &&
    attempt < OSM_PULL_ATTEMPTS
  );
}

export function mayApplyWithoutReview(change: ProposedChange): boolean {
  return (
    change.status === ProposedStatus.Added ||
    change.status === ProposedStatus.Updated
  );
}
