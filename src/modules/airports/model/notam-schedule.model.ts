/** A clock time in minutes from UTC midnight, or the sun's. */
export type ScheduleTime = number | 'sunrise' | 'sunset';

export type ScheduleHours = {
  from: ScheduleTime;
  to: ScheduleTime;
};

export type ScheduleDate = {
  /** 1 to 12, or null when the schedule names no month. */
  month: number | null;
  day: number;
};

export type ScheduleDays = {
  /** 0 is Sunday. */
  weekdays: number[];
  dates: ScheduleDateRange[];
};

export type ScheduleDateRange = {
  from: ScheduleDate;
  to: ScheduleDate;
};

/** No weekdays and no dates means every day. */
export type SchedulePeriod = ScheduleDays & {
  hours: ScheduleHours[];
};
