import { HOUR_MS, MINUTE_MS, startOfUtcDay } from '../../../../core/utils/date';
import { daylightOn } from '../../../../core/utils/sun';
import {
  ScheduleDate,
  SchedulePeriod,
  ScheduleTime,
} from '../notam-schedule.model';

const DAY_MS = 24 * HOUR_MS;

/**
 * Whether a schedule is on at a moment within the NOTAM's own period. The day
 * before counts too, for hours that run past midnight.
 */
export function isScheduledAt(
  periods: SchedulePeriod[],
  at: Date,
  latitude: number,
  longitude: number,
): boolean {
  const today = startOfUtcDay(at).getTime();

  return [today - DAY_MS, today].some((start) => {
    const day = new Date(start);

    return periods
      .filter((period) => isOnDay(period, day))
      .flatMap(({ hours }) => hours)
      .some(({ from, to }) => {
        const begins = momentOf(from, day, latitude, longitude);
        const ends = momentOf(to, day, latitude, longitude);

        if (begins === null || ends === null) {
          return false;
        }

        const until = ends <= begins ? ends + DAY_MS : ends;

        return begins <= at.getTime() && at.getTime() < until;
      });
  });
}

function isOnDay({ weekdays, dates }: SchedulePeriod, day: Date): boolean {
  if (weekdays.length === 0 && dates.length === 0) {
    return true;
  }

  return (
    weekdays.includes(day.getUTCDay()) ||
    dates.some(({ from, to }) => {
      const first = orderOf(from, day);
      const last = orderOf(to, day);
      const current = orderOf(
        { month: day.getUTCMonth() + 1, day: day.getUTCDate() },
        day,
      );

      return first <= last
        ? first <= current && current <= last
        : current >= first || current <= last;
    })
  );
}

function orderOf({ month, day }: ScheduleDate, reference: Date): number {
  return (month ?? reference.getUTCMonth() + 1) * 100 + day;
}

function momentOf(
  time: ScheduleTime,
  day: Date,
  latitude: number,
  longitude: number,
): number | null {
  if (typeof time === 'number') {
    return day.getTime() + time * MINUTE_MS;
  }

  return daylightOn(day, latitude, longitude)?.[time].getTime() ?? null;
}
