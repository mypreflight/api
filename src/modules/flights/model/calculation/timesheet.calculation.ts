import { DEFAULT_FLIGHT_HOURS, Schedule } from '../timesheet.model';

export const scheduledFlightHours = (
  schedule: Partial<Schedule> | undefined,
): number => {
  if (!schedule?.offBlockTime || !schedule.onBlockTime) {
    return DEFAULT_FLIGHT_HOURS;
  }

  const minutes =
    (new Date(schedule.onBlockTime).getTime() -
      new Date(schedule.offBlockTime).getTime()) /
    60000;

  return minutes > 0
    ? Math.round((minutes / 60) * 10) / 10
    : DEFAULT_FLIGHT_HOURS;
};

export function minutesBetween(
  from: Date | null | undefined,
  to: Date | null | undefined,
): number | null {
  if (!from || !to) {
    return null;
  }

  const minutes = (new Date(to).getTime() - new Date(from).getTime()) / 60000;

  return Math.round(minutes);
}
