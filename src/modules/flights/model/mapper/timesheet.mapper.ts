import {
  FullTimesheet,
  Schedule,
  SchedulePatch,
  SCHEDULE_TIMES,
  TIMESHEET_COLUMNS,
  TIMESHEET_COLUMN_NAMES,
  TIMESHEET_SCHEDULES,
  TimesheetColumn,
  TimesheetPatch,
  TimesheetRow,
  TimesheetScheduleName,
} from '../timesheet.model';

const COLUMN_NAMES = new Set<string>(TIMESHEET_COLUMN_NAMES);

function toSchedule(
  row: TimesheetRow,
  name: TimesheetScheduleName,
): Schedule | null {
  const columns = TIMESHEET_COLUMNS[name];
  const schedule: Schedule = {
    offBlockTime: row[columns.offBlockTime],
    takeoffTime: row[columns.takeoffTime],
    arrivalTime: row[columns.arrivalTime],
    onBlockTime: row[columns.onBlockTime],
  };

  return SCHEDULE_TIMES.some((time) => schedule[time] !== null)
    ? schedule
    : null;
}

export function toTimesheet(row: TimesheetRow): FullTimesheet {
  const timesheet: FullTimesheet = {};

  for (const name of TIMESHEET_SCHEDULES) {
    const schedule = toSchedule(row, name);

    if (schedule) {
      timesheet[name] = schedule;
    }
  }

  return timesheet;
}

export function withTimesheet<T extends TimesheetRow>(
  row: T,
): Omit<T, TimesheetColumn> & { timesheet: FullTimesheet } {
  const rest = Object.fromEntries(
    Object.entries(row).filter(([key]) => !COLUMN_NAMES.has(key)),
  ) as Omit<T, TimesheetColumn>;

  return { ...rest, timesheet: toTimesheet(row) };
}

export function toTimesheetColumns(
  name: TimesheetScheduleName,
  patch: SchedulePatch,
): Partial<TimesheetRow> {
  const columns = TIMESHEET_COLUMNS[name];
  const data: Partial<TimesheetRow> = {};

  for (const time of SCHEDULE_TIMES) {
    const value = patch[time];

    if (value !== undefined) {
      data[columns[time]] = value;
    }
  }

  return data;
}

export function toTimesheetData(
  timesheet: TimesheetPatch,
): Partial<TimesheetRow> {
  return TIMESHEET_SCHEDULES.reduce<Partial<TimesheetRow>>(
    (data, name) => ({
      ...data,
      ...toTimesheetColumns(name, timesheet[name] ?? {}),
    }),
    {},
  );
}
