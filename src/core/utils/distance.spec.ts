import { distanceMetres, haversineDistanceNm } from './distance';

describe('distance', () => {
  const frankfurt = { latitude: 50.033333, longitude: 8.570556 };
  const newYork = { latitude: 40.639751, longitude: -73.778925 };

  it('measures airports apart in whole nautical miles', () => {
    expect(haversineDistanceNm(frankfurt, newYork)).toBe(3342);
  });

  it('measures a few dozen metres on the apron', () => {
    const stand = { latitude: 50.047131, longitude: 8.574266 };
    const nose = { latitude: 50.047131 + 0.0003, longitude: 8.574266 };

    expect(distanceMetres(stand, nose)).toBeCloseTo(33.4, 1);
    expect(distanceMetres(stand, stand)).toBe(0);
  });
});
