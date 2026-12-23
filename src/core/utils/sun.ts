import { HOUR_MS, startOfUtcDay } from './date';

export type Daylight = {
  sunrise: Date;
  sunset: Date;
};

const DAY_MS = 24 * HOUR_MS;
const J2000_MS = Date.UTC(2000, 0, 1, 12);
const HORIZON_DEGREES = -0.833;

/**
 * Sunrise and sunset on the solar day whose noon falls on the given UTC date,
 * within a couple of minutes. Null where the sun stays up or down all day.
 */
export function daylightOn(
  date: Date,
  latitude: number,
  longitude: number,
): Daylight | null {
  const noon =
    startOfUtcDay(date).getTime() + DAY_MS / 2 - (longitude / 360) * DAY_MS;
  const days = (noon - J2000_MS) / DAY_MS;
  const anomaly = radians(357.5291 + 0.98560028 * days);
  const centre =
    1.9148 * Math.sin(anomaly) +
    0.02 * Math.sin(2 * anomaly) +
    0.0003 * Math.sin(3 * anomaly);
  const ecliptic = anomaly + radians(centre + 180 + 102.9372);
  const transit =
    noon +
    (0.0053 * Math.sin(anomaly) - 0.0069 * Math.sin(2 * ecliptic)) * DAY_MS;
  const declination = Math.asin(
    Math.sin(ecliptic) * Math.sin(radians(23.4397)),
  );
  const cosine =
    (Math.sin(radians(HORIZON_DEGREES)) -
      Math.sin(radians(latitude)) * Math.sin(declination)) /
    (Math.cos(radians(latitude)) * Math.cos(declination));

  if (Math.abs(cosine) > 1) {
    return null;
  }

  const half = (Math.acos(cosine) / (2 * Math.PI)) * DAY_MS;

  return {
    sunrise: new Date(transit - half),
    sunset: new Date(transit + half),
  };
}

function radians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
