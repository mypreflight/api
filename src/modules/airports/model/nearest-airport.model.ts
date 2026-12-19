import { Airport } from './airport.model';

export const NEAREST_AIRPORTS_DEFAULT_LIMIT = 10;
export const NEAREST_AIRPORTS_MAX_LIMIT = 50;

export type NearestAirportCandidate = Pick<
  Airport,
  'id' | 'icaoCode' | 'location'
>;

export type AirportDistance = {
  airportId: string;
  distanceNm: number;
};
