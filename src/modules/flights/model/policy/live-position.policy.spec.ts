import { FlightStatus } from '../flight.model';
import {
  isLivePositionCurrent,
  isLiveTracked,
  LIVE_TRACKED,
} from './live-position.policy';

describe('live position policy', () => {
  it('follows a flight from check-in until on-block', () => {
    expect(LIVE_TRACKED).toEqual([
      FlightStatus.CheckedIn,
      FlightStatus.BoardingStarted,
      FlightStatus.BoardingFinished,
      FlightStatus.TaxiingOut,
      FlightStatus.InCruise,
      FlightStatus.TaxiingIn,
    ]);
    expect(isLiveTracked(FlightStatus.Ready)).toBe(false);
    expect(isLiveTracked(FlightStatus.OnBlock)).toBe(false);
  });

  it('counts a position as current for 10 minutes', () => {
    expect(isLivePositionCurrent(600)).toBe(true);
    expect(isLivePositionCurrent(601)).toBe(false);
  });
});
