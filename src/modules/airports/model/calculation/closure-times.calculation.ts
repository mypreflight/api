import { AirportPosition, NotamTimes } from '../airport-notam.model';
import {
  notamScheduleOf,
  readNotamSchedule,
} from '../mapper/notam-schedule.mapper';
import { isScheduledAt } from './notam-schedule.calculation';

const NAMES_HOURS =
  /\b(DLY|DAILY|EVERY|(MON|TUE|WED|THU|FRI|SAT|SUN)(DAY)?|HJ|HN|SR|SS)\b|\b\d{4}-\d{4}\b/;

/** The hours a NOTAM applies, from the FAA's field or its item D). */
export function scheduleOf({ schedule, raw }: NotamTimes): string | null {
  return schedule ?? notamScheduleOf(raw);
}

/**
 * Whether a NOTAM applies at a moment. Null when nobody can tell: its hours
 * can't be read, or its estimated end has passed without it being cancelled.
 */
export function appliesAt(
  notam: NotamTimes,
  at: Date,
  { latitude, longitude }: AirportPosition,
): boolean | null {
  if (at < notam.dateEffective) {
    return false;
  }

  if (notam.dateExpire !== null && at >= notam.dateExpire) {
    return notam.isEndEstimated ? null : false;
  }

  const schedule = scheduleOf(notam);

  if (schedule === null) {
    return NAMES_HOURS.test(notam.text) ? null : true;
  }

  const periods = readNotamSchedule(schedule);

  return periods === null
    ? null
    : isScheduledAt(periods, at, latitude, longitude);
}
