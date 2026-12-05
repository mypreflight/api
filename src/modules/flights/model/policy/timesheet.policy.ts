import { FlightStatus } from '../flight.model';
import { SchedulePatch } from '../timesheet.model';
import { assertWithin } from './lifecycle.policy';
import { StatusError, StatusWindow } from '../flight.model';
import {
  InvalidStatusToChangeScheduleError,
  InvalidStatusToPredictArrivalError,
  InvalidStatusToPredictOffBlockError,
  InvalidStatusToPredictOnBlockError,
  InvalidStatusToPredictTakeoffError,
} from '../error/flight.error';

const PREDICTABLE: ReadonlyArray<{
  time: keyof SchedulePatch;
  window: StatusWindow;
  error: StatusError;
}> = [
  {
    time: 'offBlockTime',
    window: { from: FlightStatus.Created, until: FlightStatus.TaxiingOut },
    error: InvalidStatusToPredictOffBlockError,
  },
  {
    time: 'takeoffTime',
    window: { from: FlightStatus.Created, until: FlightStatus.InCruise },
    error: InvalidStatusToPredictTakeoffError,
  },
  {
    time: 'arrivalTime',
    window: { from: FlightStatus.Created, until: FlightStatus.TaxiingIn },
    error: InvalidStatusToPredictArrivalError,
  },
  {
    time: 'onBlockTime',
    window: { from: FlightStatus.Created, until: FlightStatus.OnBlock },
    error: InvalidStatusToPredictOnBlockError,
  },
];

export function assertCanReschedule(status: FlightStatus): void {
  assertWithin(
    status,
    { from: FlightStatus.Created, until: FlightStatus.Ready },
    InvalidStatusToChangeScheduleError,
  );
}

export function assertCanPredict(
  status: FlightStatus,
  prediction: SchedulePatch,
): void {
  for (const rule of PREDICTABLE) {
    if (prediction[rule.time] !== undefined) {
      assertWithin(status, rule.window, rule.error);
    }
  }
}
