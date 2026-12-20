import { FlightStatus } from '../flight.model';
import { LIVE_POSITION_MAX_AGE_SECONDS } from '../live-flight.model';
import { statusesWithin } from './lifecycle.policy';

/**
 * The platform follows a flight's live position from check-in to on-block,
 * and serves it for that long. After on-block the stored path is the record,
 * and the receiver's track under the same callsign may already be another
 * flight's.
 */
export const LIVE_TRACKED = statusesWithin({
  from: FlightStatus.CheckedIn,
  until: FlightStatus.OnBlock,
});

export function isLiveTracked(status: FlightStatus): boolean {
  return LIVE_TRACKED.includes(status);
}

export function isLivePositionCurrent(ageSeconds: number): boolean {
  return ageSeconds <= LIVE_POSITION_MAX_AGE_SECONDS;
}
