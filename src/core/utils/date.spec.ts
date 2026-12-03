import { toIsoStringOrNull } from './date';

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
