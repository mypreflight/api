export type GeoPoint = { latitude: number; longitude: number };

export type RunwayEnds = {
  threshold: GeoPoint;
  opposite: GeoPoint;
  elevationFt: number;
  widthM: number;
};

export type RunwayFrame = {
  origin: GeoPoint;
  bearingRad: number;
  elevationFt: number;
  widthM: number;
};

const EARTH_RADIUS_M = 6_371_000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

function initialBearing(from: GeoPoint, to: GeoPoint): number {
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);

  return Math.atan2(
    Math.sin(longitudeDelta) * Math.cos(toLatitude),
    Math.cos(fromLatitude) * Math.sin(toLatitude) -
      Math.sin(fromLatitude) * Math.cos(toLatitude) * Math.cos(longitudeDelta),
  );
}

export function runwayFrame(runway: RunwayEnds): RunwayFrame {
  return {
    origin: runway.threshold,
    bearingRad: initialBearing(runway.threshold, runway.opposite),
    elevationFt: runway.elevationFt,
    widthM: runway.widthM,
  };
}

export function pointOnRunway(
  frame: RunwayFrame,
  alongM: number,
  rightM: number,
): GeoPoint {
  const north =
    alongM * Math.cos(frame.bearingRad) - rightM * Math.sin(frame.bearingRad);
  const east =
    alongM * Math.sin(frame.bearingRad) + rightM * Math.cos(frame.bearingRad);

  return {
    latitude: frame.origin.latitude + toDegrees(north / EARTH_RADIUS_M),
    longitude:
      frame.origin.longitude +
      toDegrees(
        east / (EARTH_RADIUS_M * Math.cos(toRadians(frame.origin.latitude))),
      ),
  };
}

export function headingOnRunway(frame: RunwayFrame, offsetDeg: number): number {
  const heading = toDegrees(frame.bearingRad) + offsetDeg;

  return ((heading % 360) + 360) % 360;
}
