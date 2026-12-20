import { haversineDistanceNm } from '../../../../core/utils/distance';
import { Coordinates } from '../airport.model';
import {
  AirportDistance,
  NearestAirportCandidate,
} from '../nearest-airport.model';

type RankedAirport = AirportDistance & { icaoCode: string };

// Ranked on the whole nautical miles the response carries, so airports the
// list shows at the same distance follow their ICAO codes.
export function nearestAirports(
  point: Coordinates,
  candidates: NearestAirportCandidate[],
  limit: number,
): AirportDistance[] {
  return candidates
    .filter((airport) => hasCoordinates(airport.location))
    .map(
      (airport): RankedAirport => ({
        airportId: airport.id,
        icaoCode: airport.icaoCode,
        distanceNm: haversineDistanceNm(point, airport.location),
      }),
    )
    .sort(
      (a, b) =>
        a.distanceNm - b.distanceNm || a.icaoCode.localeCompare(b.icaoCode),
    )
    .slice(0, limit)
    .map(({ airportId, distanceNm }) => ({ airportId, distanceNm }));
}

// The location column is JSON, and creating an airport doesn't validate the
// coordinates inside it, so an airport may hold none that can be measured.
export function hasCoordinates(location: Coordinates): boolean {
  return (
    Number.isFinite(location.latitude) && Number.isFinite(location.longitude)
  );
}
