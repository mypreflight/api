import { AirportMarkerView } from '../../infra/database/airports.repository';
import { AerodromeType, DataQuality } from '../airport.model';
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
    dataQuality: DataQuality.Flagship,
    aerodromeType: AerodromeType.InternationalHub,
    annualPassengers: 63100559,
    annualPassengersYear: 2025,
    annualPassengersSource: 'Eurostat',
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
        dataQuality: DataQuality.Flagship,
        aerodromeType: AerodromeType.InternationalHub,
        annualPassengers: { count: 63100559, year: 2025, source: 'Eurostat' },
      },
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
