import { AirportMarkerView } from '../../infra/database/airports.repository';
import { toAirportMarkers } from './airport-marker.mapper';

function row(icaoCode: string, location: unknown): AirportMarkerView {
  return {
    id: `id-${icaoCode}`,
    icaoCode,
    iataCode: icaoCode.slice(1),
    name: icaoCode,
    city: { id: 'city', name: 'Frankfurt' },
    country: 'DE',
    timezone: 'Europe/Berlin',
    location: location as AirportMarkerView['location'],
    groundDetail: null,
  };
}

describe('toAirportMarkers', () => {
  it('puts each airport at its location with its country named', () => {
    expect(
      toAirportMarkers([row('EDDF', { latitude: 50.03, longitude: 8.57 })]),
    ).toEqual([
      {
        id: 'id-EDDF',
        icaoCode: 'EDDF',
        iataCode: 'DDF',
        name: 'EDDF',
        city: { id: 'city', name: 'Frankfurt' },
        country: { code: 'DE', name: 'Germany' },
        timezone: 'Europe/Berlin',
        location: { latitude: 50.03, longitude: 8.57 },
        hasGroundDetail: false,
      },
    ]);
  });

  it('says which airports had their ground imported', () => {
    const location = { latitude: 50.03, longitude: 8.57 };

    expect(
      toAirportMarkers([
        { ...row('EDDF', location), groundDetail: { airportId: 'id-EDDF' } },
        row('EDDW', location),
      ]).map(({ icaoCode, hasGroundDetail }) => [icaoCode, hasGroundDetail]),
    ).toEqual([
      ['EDDF', true],
      ['EDDW', false],
    ]);
  });

  it('leaves out an airport whose location holds no coordinates', () => {
    expect(
      toAirportMarkers([
        row('EDDF', {}),
        row('EDDM', { latitude: null, longitude: 11.79 }),
      ]),
    ).toEqual([]);
  });
});
