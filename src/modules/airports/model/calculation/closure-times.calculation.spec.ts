import { NotamTimes } from '../airport-notam.model';
import { appliesAt, scheduleOf } from './closure-times.calculation';

const BOSTON = { latitude: 42.36, longitude: -71.02 };

function notam(overrides: Partial<NotamTimes> = {}): NotamTimes {
  return {
    dateEffective: new Date('2026-12-23T22:00:00.000Z'),
    dateExpire: new Date('2026-12-28T04:00:00.000Z'),
    isEndEstimated: false,
    schedule: null,
    raw: '',
    text: 'RWY 04L/22R CLSD',
    ...overrides,
  };
}

describe('appliesAt', () => {
  it.each([
    ['before it begins', '2026-12-23T21:59:00Z', false],
    ['once it begins', '2026-12-23T22:00:00Z', true],
    ['at its end', '2026-12-28T04:00:00Z', false],
  ])('tells a closure without hours %s', (_, at, expected) => {
    expect(appliesAt(notam(), new Date(at), BOSTON)).toBe(expected);
  });

  it.each([
    ['the night before it begins', '2026-12-23T03:00:00Z', false],
    ['its first night', '2026-12-24T03:00:00Z', true],
    ['by day', '2026-12-24T12:00:00Z', false],
    ['the night it has ended', '2026-12-28T04:00:00Z', false],
  ])('keeps to both its hours and its period: %s', (_, at, expected) => {
    const nightly = notam({ schedule: 'DAILY 2200-0430' });

    expect(appliesAt(nightly, new Date(at), BOSTON)).toBe(expected);
  });

  it('does not know after an estimated end, until someone cancels it', () => {
    const estimated = notam({ isEndEstimated: true });
    const late = new Date('2026-12-28T05:00:00Z');

    expect(appliesAt(estimated, late, BOSTON)).toBeNull();
  });

  it.each([
    [{ schedule: 'LAST FULL WEEK OF THE MONTH' }],
    [{ schedule: 'TUE WED THU FRI' }],
    [{ text: 'TWY A CLSD EVERY SECOND TUE' }],
    [{ text: 'RWY 09/27 CLSD 0500-1000' }],
  ])('does not know with %p', (overrides) => {
    const at = new Date('2026-12-24T12:00:00Z');

    expect(appliesAt(notam(overrides), at, BOSTON)).toBeNull();
  });
});

describe('scheduleOf', () => {
  it('reads item D) where the source gives no field for it', () => {
    const raw =
      'A) EDDF B) 2612212200 C) 2612260330\n D) DAILY 2200-0330\n E) CLSD';

    expect(scheduleOf(notam({ raw }))).toBe('DAILY 2200-0330');
  });
});
