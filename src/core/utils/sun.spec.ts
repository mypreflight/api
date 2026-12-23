import { daylightOn } from './sun';

const THREE_MINUTES_MS = 180_000;

describe('daylightOn', () => {
  it.each([
    ['Warsaw in winter', 52.17, 20.97, '2026-12-21', '06:42', '14:25'],
    ['Warsaw in summer', 52.17, 20.97, '2026-06-21', '02:14', '19:01'],
    ['the equator at the equinox', 0, 0, '2026-03-20', '06:04', '18:10'],
  ])(
    'knows sunrise and sunset in %s',
    (_, latitude, longitude, day, rises, sets) => {
      const daylight = daylightOn(new Date(day), latitude, longitude);
      const off = (time: Date | undefined, expected: string) =>
        Math.abs((time?.getTime() ?? 0) - Date.parse(`${day}T${expected}:00Z`));

      expect(off(daylight?.sunrise, rises)).toBeLessThan(THREE_MINUTES_MS);
      expect(off(daylight?.sunset, sets)).toBeLessThan(THREE_MINUTES_MS);
    },
  );

  it('has none where the sun stays down', () => {
    expect(daylightOn(new Date('2026-12-21'), 69.68, 18.92)).toBeNull();
  });
});
