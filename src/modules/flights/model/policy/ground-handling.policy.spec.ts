import { FlightStatus } from '../flight.model';
import { GroundHandlingService } from '../ground-handling.model';
import { SessionClient } from '../../../auth/model/session-client.model';
import {
  assertCanAutomateWithGsx,
  assertCanClaimGsxFrom,
  assertCanReportGroundHandling,
  assertCanReportParkedStand,
  assertCanReportTurnaroundService,
} from './ground-handling.policy';
import {
  GroundHandlingReportableByCaptainOnlyError,
  GsxAutomationDisabledError,
  GsxSourceRequiresTransponderError,
  InvalidStatusToReportBoardingProgressError,
  InvalidStatusToReportDeboardingProgressError,
  InvalidStatusToReportParkedStandError,
  InvalidStatusToReportTurnaroundServiceError,
} from '../error/flight.error';

const LIFECYCLE = Object.values(FlightStatus);

describe('ground handling policy', () => {
  it('lets GSX drive a step only while its automation is on', () => {
    expect(() => assertCanAutomateWithGsx(true)).not.toThrow();
    expect(() => assertCanAutomateWithGsx(false)).toThrow(
      GsxAutomationDisabledError,
    );
  });

  it('lets only the Transponder name GSX as the source', () => {
    expect(() =>
      assertCanClaimGsxFrom(SessionClient.Transponder),
    ).not.toThrow();
    expect(() => assertCanClaimGsxFrom(SessionClient.Web)).toThrow(
      GsxSourceRequiresTransponderError,
    );
  });

  it('takes progress from the captain only', () => {
    expect(() =>
      assertCanReportGroundHandling(
        FlightStatus.CheckedIn,
        GroundHandlingService.Boarding,
        false,
      ),
    ).toThrow(GroundHandlingReportableByCaptainOnlyError);
  });

  it.each(LIFECYCLE)(
    'takes boarding progress only from check-in until off-block, here %s',
    (status) => {
      const open = [
        FlightStatus.CheckedIn,
        FlightStatus.BoardingStarted,
        FlightStatus.BoardingFinished,
      ];
      const check = () =>
        assertCanReportGroundHandling(
          status,
          GroundHandlingService.Boarding,
          true,
        );

      if (open.includes(status)) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(InvalidStatusToReportBoardingProgressError);
      }
    },
  );

  it.each(LIFECYCLE)(
    'takes deboarding progress only from on-block until closing, here %s',
    (status) => {
      const open = [
        FlightStatus.OnBlock,
        FlightStatus.OffboardingStarted,
        FlightStatus.OffboardingFinished,
      ];
      const check = () =>
        assertCanReportGroundHandling(
          status,
          GroundHandlingService.Deboarding,
          true,
        );

      if (open.includes(status)) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(InvalidStatusToReportDeboardingProgressError);
      }
    },
  );

  it('takes the parked stand from the captain only', () => {
    expect(() =>
      assertCanReportParkedStand(FlightStatus.CheckedIn, true),
    ).not.toThrow();
    expect(() =>
      assertCanReportParkedStand(FlightStatus.CheckedIn, false),
    ).toThrow(GroundHandlingReportableByCaptainOnlyError);
  });

  it.each(LIFECYCLE)(
    'takes the parked stand only from check-in until closing, here %s',
    (status) => {
      const closed = [
        FlightStatus.Created,
        FlightStatus.Ready,
        FlightStatus.Closed,
        FlightStatus.Cancelled,
      ];
      const check = () => assertCanReportParkedStand(status, true);

      if (closed.includes(status)) {
        expect(check).toThrow(InvalidStatusToReportParkedStandError);
      } else {
        expect(check).not.toThrow();
      }
    },
  );

  it('takes turnaround services from the captain only', () => {
    expect(() =>
      assertCanReportTurnaroundService(FlightStatus.CheckedIn, false),
    ).toThrow(GroundHandlingReportableByCaptainOnlyError);
  });

  it.each(LIFECYCLE)(
    'takes turnaround services only from check-in until closing, here %s',
    (status) => {
      const closed = [
        FlightStatus.Created,
        FlightStatus.Ready,
        FlightStatus.Closed,
        FlightStatus.Cancelled,
      ];
      const check = () => assertCanReportTurnaroundService(status, true);

      if (closed.includes(status)) {
        expect(check).toThrow(InvalidStatusToReportTurnaroundServiceError);
      } else {
        expect(check).not.toThrow();
      }
    },
  );
});
