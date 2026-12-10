import { FlightStatus } from '../flight.model';
import { GroundHandlingService } from '../ground-handling.model';
import { SessionClient } from '../../../auth/model/session-client.model';
import { assertWithin } from './lifecycle.policy';
import { StatusError, StatusWindow } from '../flight.model';
import {
  GroundHandlingReportableByCaptainOnlyError,
  GsxAutomationDisabledError,
  GsxSourceRequiresTransponderError,
  InvalidStatusToReportBoardingProgressError,
  InvalidStatusToReportDeboardingProgressError,
  InvalidStatusToReportTurnaroundServiceError,
} from '../error/flight.error';

const REPORTABLE: Record<
  GroundHandlingService,
  { window: StatusWindow; error: StatusError }
> = {
  [GroundHandlingService.Boarding]: {
    window: { from: FlightStatus.CheckedIn, until: FlightStatus.TaxiingOut },
    error: InvalidStatusToReportBoardingProgressError,
  },
  [GroundHandlingService.Deboarding]: {
    window: { from: FlightStatus.OnBlock, until: FlightStatus.Closed },
    error: InvalidStatusToReportDeboardingProgressError,
  },
};

const TURNAROUND_SERVICE_WINDOW: StatusWindow = {
  from: FlightStatus.CheckedIn,
  until: FlightStatus.Closed,
};

export function assertCanAutomateWithGsx(armed: boolean): void {
  if (!armed) {
    throw new GsxAutomationDisabledError();
  }
}

export function assertCanClaimGsxFrom(client: SessionClient): void {
  if (client !== SessionClient.Transponder) {
    throw new GsxSourceRequiresTransponderError();
  }
}

export function assertCanReportGroundHandling(
  status: FlightStatus,
  service: GroundHandlingService,
  isCaptain: boolean,
): void {
  if (!isCaptain) {
    throw new GroundHandlingReportableByCaptainOnlyError();
  }

  assertWithin(status, REPORTABLE[service].window, REPORTABLE[service].error);
}

export function assertCanReportTurnaroundService(
  status: FlightStatus,
  isCaptain: boolean,
): void {
  if (!isCaptain) {
    throw new GroundHandlingReportableByCaptainOnlyError();
  }

  assertWithin(
    status,
    TURNAROUND_SERVICE_WINDOW,
    InvalidStatusToReportTurnaroundServiceError,
  );
}
