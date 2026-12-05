import { DEFAULT_FLIGHT_HOURS, Schedule } from '../timesheet.model';
import { elapsedMinutes } from '../../../../core/utils/date';
import { roundTo } from '../../../../core/utils/number';

export const scheduledFlightHours = (
  schedule: Partial<Schedule> | undefined,
): number => {
  if (!schedule?.offBlockTime || !schedule.onBlockTime) {
    return DEFAULT_FLIGHT_HOURS;
  }

  const minutes = elapsedMinutes(schedule.offBlockTime, schedule.onBlockTime);

  return minutes > 0 ? roundTo(minutes / 60, 1) : DEFAULT_FLIGHT_HOURS;
};

export function minutesBetween(
  from: Date | null | undefined,
  to: Date | null | undefined,
): number | null {
  if (!from || !to) {
    return null;
  }

  return Math.round(elapsedMinutes(from, to));
}
