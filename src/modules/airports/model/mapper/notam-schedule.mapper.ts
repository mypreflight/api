import {
  ScheduleDate,
  ScheduleDays,
  ScheduleHours,
  SchedulePeriod,
  ScheduleTime,
} from '../notam-schedule.model';

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];
const FILLERS = new Set(['DAILY', 'DLY', 'EV', 'EVERY', 'AND']);
const HOURS = /^(\d{4}|SR|SS)[-/](\d{4}|SR|SS)$/;
const ALL_DAY: ScheduleHours = { from: 0, to: 24 * 60 };

/** Item D) of a NOTAM, or null when it runs for its whole period. */
export function notamScheduleOf(raw: string): string | null {
  const match = /\bD\)\s*([\s\S]*?)\s*\b[EFG]\)/.exec(raw);

  return match === null ? null : match[1].replace(/\s+/g, ' ');
}

/** The periods of a schedule, or null when it holds anything unknown. */
export function readNotamSchedule(schedule: string): SchedulePeriod[] | null {
  const tokens = schedule
    .toUpperCase()
    .replace(/,/g, ' ')
    .split(/\s+/)
    .filter((token) => token !== '' && !FILLERS.has(token));
  const periods: SchedulePeriod[] = [];
  let period = emptyPeriod();
  let month: number | null = null;

  for (let at = 0; at < tokens.length; at++) {
    const hours = hoursOf(tokens[at]);

    if (hours !== null) {
      period.hours.push(hours);
      continue;
    }

    if (period.hours.length > 0) {
      periods.push(period);
      period = emptyPeriod();
    }

    if (MONTHS.includes(tokens[at])) {
      month = MONTHS.indexOf(tokens[at]) + 1;
      continue;
    }

    const weekdays = weekdaysOf(tokens[at]);

    if (weekdays !== null) {
      period.weekdays.push(...weekdays);
      continue;
    }

    const [, first, untilMonth, untilDay] =
      /^(\d{1,2})(?:-(?:([A-Z]{3})|(\d{1,2})))?$/.exec(tokens[at]) ?? [];

    if (first === undefined) {
      return null;
    }

    const from: ScheduleDate = { month, day: Number(first) };
    let to = from;

    if (untilMonth !== undefined) {
      const day = Number(tokens[at + 1]);

      if (!MONTHS.includes(untilMonth) || !Number.isInteger(day)) {
        return null;
      }

      month = MONTHS.indexOf(untilMonth) + 1;
      to = { month, day };
      at++;
    } else if (untilDay !== undefined) {
      to = { month, day: Number(untilDay) };
    }

    period.dates.push({ from, to });
  }

  if (period.hours.length === 0) {
    return null;
  }

  return [...periods, period];
}

function emptyPeriod(): SchedulePeriod {
  const days: ScheduleDays = { weekdays: [], dates: [] };

  return { ...days, hours: [] };
}

function hoursOf(token: string): ScheduleHours | null {
  if (token === 'H24') {
    return ALL_DAY;
  }

  const match = HOURS.exec(token);
  const from = match && timeOf(match[1]);
  const to = match && timeOf(match[2]);

  return from === null || to === null ? null : { from, to };
}

function timeOf(token: string): ScheduleTime | null {
  if (token === 'SR') {
    return 'sunrise';
  }

  if (token === 'SS') {
    return 'sunset';
  }

  const hours = Number(token.slice(0, 2));
  const minutes = Number(token.slice(2));

  return hours > 24 || minutes > 59 ? null : hours * 60 + minutes;
}

function weekdaysOf(token: string): number[] | null {
  const [first, last = first] = token.split('-');
  const from = WEEKDAYS.indexOf(first);
  const to = WEEKDAYS.indexOf(last);

  if (from === -1 || to === -1) {
    return null;
  }

  const count = ((to - from + 7) % 7) + 1;

  return Array.from({ length: count }, (_, index) => (from + index) % 7);
}
