import {
  AerodromeNotFoundError,
  AirportDataTooLargeError,
  OsmProviderUnavailableError,
} from '../../../../core/provider/osm/error/osm.error';
import {
  AirportOsmPullFailure,
  AirportOsmPullState,
  OsmPullFailureReason,
  OsmPullJob,
  OsmPullStatus,
} from '../osm-pull.model';

/**
 * Anything but the two answers that say the airport itself is the problem
 * counts as OpenStreetMap being unavailable, which a pull reads again after.
 */
export function toOsmPullFailure(error: unknown): AirportOsmPullFailure {
  if (error instanceof AerodromeNotFoundError) {
    return {
      reason: OsmPullFailureReason.AerodromeNotFound,
      message: error.message,
    };
  }

  if (error instanceof AirportDataTooLargeError) {
    return { reason: OsmPullFailureReason.TooLarge, message: error.message };
  }

  return {
    reason: OsmPullFailureReason.Unavailable,
    message: new OsmProviderUnavailableError().message,
  };
}

export function toAirportOsmPullState(
  airportId: string,
  job: OsmPullJob | null,
  held: boolean,
  now: Date,
): AirportOsmPullState {
  if (job === null) {
    return {
      airportId,
      status: OsmPullStatus.Idle,
      held,
      elapsedSeconds: null,
      attempt: null,
      failure: null,
    };
  }

  const elapsedSeconds =
    job.status === OsmPullStatus.Pulling
      ? Math.max(
          0,
          Math.floor((now.getTime() - job.startedAt.getTime()) / 1000),
        )
      : null;

  return {
    airportId,
    status: job.status,
    held,
    elapsedSeconds,
    attempt: job.attempt,
    failure: job.failure,
  };
}
