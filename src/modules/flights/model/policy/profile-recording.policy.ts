import { FlightStatus, StatusWindow } from '../flight.model';
import { assertWithin } from './lifecycle.policy';
import {
  InvalidStatusToReportProfileRecordingError,
  ProfileRecordingReadableByCaptainOnlyError,
  ProfileRecordingReportableByCaptainOnlyError,
} from '../error/profile-recording.error';

const RECORDING_WINDOW: StatusWindow = {
  from: FlightStatus.CheckedIn,
  until: FlightStatus.Closed,
};

export function assertCanReportProfileRecording(
  status: FlightStatus,
  isCaptain: boolean,
): void {
  if (!isCaptain) {
    throw new ProfileRecordingReportableByCaptainOnlyError();
  }

  assertWithin(
    status,
    RECORDING_WINDOW,
    InvalidStatusToReportProfileRecordingError,
  );
}

export function assertCanReadProfileRecording(isCaptain: boolean): void {
  if (!isCaptain) {
    throw new ProfileRecordingReadableByCaptainOnlyError();
  }
}
