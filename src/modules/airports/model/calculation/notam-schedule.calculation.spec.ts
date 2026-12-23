import { readNotamSchedule } from '../mapper/notam-schedule.mapper';
import { isScheduledAt } from './notam-schedule.calculation';

const KRAKOW = { latitude: 50.08, longitude: 19.78 };

function isOn(schedule: string, at: string): boolean {
  const periods = readNotamSchedule(schedule);

  if (periods === null) {
    throw new Error(`Unread schedule: ${schedule}`);
  }

  return isScheduledAt(
    periods,
    new Date(at),
    KRAKOW.latitude,
    KRAKOW.longitude,
  );
}

describe('isScheduledAt', () => {
  it.each([
    ['DAILY 2200-0330', '2026-12-23T03:29:00Z', true],
    ['DAILY 2200-0330', '2026-12-23T03:30:00Z', false],
    ['DAILY 2200-0330', '2026-12-23T22:00:00Z', true],
    ['MON-SAT 0600-1700', '2026-12-23T12:00:00Z', true],
    ['MON-SAT 0600-1700', '2026-12-27T12:00:00Z', false],
    ['EV SAT AND SUN 0430-0530', '2026-12-26T05:00:00Z', true],
    ['EV SAT AND SUN 0430-0530', '2026-12-25T05:00:00Z', false],
    ['09 23 2130-2230', '2026-12-23T22:00:00Z', true],
    ['12-13 19-20 26-27 1450/2100', '2026-12-20T15:00:00Z', true],
    ['12-13 19-20 26-27 1450/2100', '2026-12-21T15:00:00Z', false],
    [
      'MON-THU 1600-0500, FRI 1600-2359, SAT-SUN H24',
      '2026-12-26T12:00:00Z',
      true,
    ],
    [
      'MON-THU 1600-0500, FRI 1600-2359, SAT-SUN H24',
      '2026-12-25T04:59:00Z',
      true,
    ],
    [
      'MON-THU 1600-0500, FRI 1600-2359, SAT-SUN H24',
      '2026-12-25T12:00:00Z',
      false,
    ],
    [
      'NOV 16-DEC 24 1630-2200, DEC 26-JAN 02 1630-2200',
      '2026-12-25T17:00:00Z',
      false,
    ],
    [
      'NOV 16-DEC 24 1630-2200, DEC 26-JAN 02 1630-2200',
      '2027-01-02T17:00:00Z',
      true,
    ],
    ['OCT 20 2117-0259 21-JAN 16 0900-0259', '2026-10-20T12:00:00Z', false],
    ['OCT 20 2117-0259 21-JAN 16 0900-0259', '2027-01-17T02:00:00Z', true],
    ['NOV 30-DEC 03 06-10 2142/2330', '2026-12-07T22:00:00Z', true],
    ['DAILY SS-SR', '2026-12-23T14:30:00Z', false],
    ['DAILY SS-SR', '2026-12-23T14:50:00Z', true],
    ['DAILY SS-SR', '2026-12-24T06:50:00Z', false],
  ])('"%s" at %s: %s', (schedule, at, expected) => {
    expect(isOn(schedule, at)).toBe(expected);
  });

  it('reads nothing from a schedule it does not know', () => {
    expect(readNotamSchedule('HOURS AS PER AIP SUP')).toBeNull();
  });
});
