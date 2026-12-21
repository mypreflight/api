import {
  assertCanReadProfileRecording,
  assertCanReportProfileRecording,
} from './profile-recording.policy';
import { FlightStatus } from '../flight.model';
import {
  InvalidStatusToReportProfileRecordingError,
  ProfileRecordingReadableByCaptainOnlyError,
  ProfileRecordingReportableByCaptainOnlyError,
} from '../error/profile-recording.error';

describe('profile recording policy', () => {
  it('takes a recording from check-in until the flight is closed', () => {
    for (const status of [
      FlightStatus.CheckedIn,
      FlightStatus.TaxiingOut,
      FlightStatus.InCruise,
      FlightStatus.TaxiingIn,
      FlightStatus.OffboardingFinished,
    ]) {
      expect(() => assertCanReportProfileRecording(status, true)).not.toThrow();
    }

    for (const status of [
      FlightStatus.Created,
      FlightStatus.Ready,
      FlightStatus.Closed,
      FlightStatus.Cancelled,
    ]) {
      expect(() => assertCanReportProfileRecording(status, true)).toThrow(
        InvalidStatusToReportProfileRecordingError,
      );
    }
  });

  it('takes a recording from the captain only', () => {
    expect(() =>
      assertCanReportProfileRecording(FlightStatus.InCruise, false),
    ).toThrow(ProfileRecordingReportableByCaptainOnlyError);
  });

  it('shows the recording to the captain only', () => {
    expect(() => assertCanReadProfileRecording(true)).not.toThrow();
    expect(() => assertCanReadProfileRecording(false)).toThrow(
      ProfileRecordingReadableByCaptainOnlyError,
    );
  });
});
