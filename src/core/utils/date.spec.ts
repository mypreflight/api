import {
  elapsedMinutes,
  formatUtcTime,
  startOfUtcDay,
  toIsoDate,
  toIsoStringOrNull,
} from './date';

describe('toIsoStringOrNull', () => {
  it('writes a date as an ISO 8601 string', () => {
    expect(toIsoStringOrNull(new Date(Date.UTC(2026, 11, 3, 10, 42)))).toBe(
      '2026-12-03T10:42:00.000Z',
    );
  });

  it('keeps a missing date missing', () => {
    expect(toIsoStringOrNull(null)).toBeNull();
  });
});

describe('startOfUtcDay', () => {
  it('drops the time of day in UTC', () => {
    expect(
      startOfUtcDay(new Date('2025-01-01T16:18:00.000Z')).toISOString(),
    ).toBe('2025-01-01T00:00:00.000Z');
  });
});

describe('toIsoDate', () => {
  it('writes the UTC calendar day', () => {
    expect(toIsoDate(new Date(Date.UTC(2026, 11, 3, 23, 59)))).toBe(
      '2026-12-03',
    );
  });
});

describe('formatUtcTime', () => {
  it('writes the UTC hours and minutes', () => {
    expect(formatUtcTime(new Date(Date.UTC(2026, 11, 3, 7, 5, 59)))).toBe(
      '07:05',
    );
  });
});

describe('elapsedMinutes', () => {
  it('counts the minutes from one time to another, fractions included', () => {
    expect(
      elapsedMinutes(
        new Date(Date.UTC(2026, 11, 3, 10, 0)),
        new Date(Date.UTC(2026, 11, 3, 11, 30, 30)),
      ),
    ).toBe(90.5);
  });

  it('is negative when the second time comes first', () => {
    expect(
      elapsedMinutes(
        new Date(Date.UTC(2026, 11, 3, 11, 0)),
        new Date(Date.UTC(2026, 11, 3, 10, 0)),
      ),
    ).toBe(-60);
  });
});
