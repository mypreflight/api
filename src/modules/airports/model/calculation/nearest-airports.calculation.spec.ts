import { Coordinates } from '../airport.model';
import { NearestAirportCandidate } from '../nearest-airport.model';
import { nearestAirports } from './nearest-airports.calculation';

const airport = (
  icaoCode: string,
  latitude: number,
  longitude: number,
): NearestAirportCandidate => ({
  id: icaoCode,
  icaoCode,
  location: { latitude, longitude },
});

const jfk = airport('KJFK', 40.6413, -73.7781);
const philadelphia = airport('KPHL', 39.87113, -75.24349);
const boston = airport('KBOS', 42.36454, -71.01663);
const gander = airport('CYQX', 48.936901, -54.5681);

describe('nearestAirports', () => {
  it('puts the nearest airport first, the one at the point at 0 nm', () => {
    expect(
      nearestAirports(jfk.location, [gander, boston, jfk, philadelphia], 10),
    ).toEqual([
      { airportId: 'KJFK', distanceNm: 0 },
      { airportId: 'KPHL', distanceNm: 82 },
      { airportId: 'KBOS', distanceNm: 162 },
      { airportId: 'CYQX', distanceNm: 954 },
    ]);
  });

  it('answers no more airports than the limit', () => {
    expect(
      nearestAirports(jfk.location, [gander, boston, jfk, philadelphia], 2),
    ).toEqual([
      { airportId: 'KJFK', distanceNm: 0 },
      { airportId: 'KPHL', distanceNm: 82 },
    ]);
  });

  it('follows the ICAO code between airports at the same distance', () => {
    const point = { latitude: 50, longitude: 10 };
    const north = airport('EDDB', 50.1, 10);
    const south = airport('EDDA', 49.9, 10);

    expect(nearestAirports(point, [north, south], 10)).toEqual([
      { airportId: 'EDDA', distanceNm: 6 },
      { airportId: 'EDDB', distanceNm: 6 },
    ]);
  });

  it('ranks on the whole nautical miles it answers', () => {
    const point = { latitude: 50, longitude: 10 };
    const nearer = airport('EDDZ', 50.1, 10);
    const further = airport('EDDA', 50.105, 10);

    expect(nearestAirports(point, [nearer, further], 10)).toEqual([
      { airportId: 'EDDA', distanceNm: 6 },
      { airportId: 'EDDZ', distanceNm: 6 },
    ]);
  });

  it('measures across the antimeridian', () => {
    const point = { latitude: 0, longitude: 179.9 };
    const across = airport('NFTF', 0, -179.9);
    const sameSide = airport('NFFN', 0, 179);

    expect(nearestAirports(point, [sameSide, across], 10)).toEqual([
      { airportId: 'NFTF', distanceNm: 12 },
      { airportId: 'NFFN', distanceNm: 54 },
    ]);
  });

  it('leaves out an airport whose location holds no coordinates', () => {
    const empty = {
      ...airport('ZZZZ', 0, 0),
      location: {} as Coordinates,
    };
    const unreadable = {
      ...airport('ZZZY', 0, 0),
      location: { latitude: 'abc' } as unknown as Coordinates,
    };

    expect(
      nearestAirports(jfk.location, [empty, unreadable, philadelphia], 10),
    ).toEqual([{ airportId: 'KPHL', distanceNm: 82 }]);
  });

  it('answers nothing when there is no airport', () => {
    expect(nearestAirports(jfk.location, [], 10)).toEqual([]);
  });
});
