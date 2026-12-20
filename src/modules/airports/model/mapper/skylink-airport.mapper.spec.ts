import { SkylinkAirportResponse } from '../../../../core/provider/skylink/type/skylink.types';
import { Continent } from '../airport.model';
import { skylinkAirportToRequest } from './skylink-airport.mapper';

function skylink(timezone: string): SkylinkAirportResponse {
  return {
    icao: 'EDDW',
    iata: 'BRE',
    name: 'Bremen Airport',
    city: 'Bremen',
    region: 'Bremen',
    country: 'DE',
    elevation_ft: '14',
    latitude: '53.0475',
    longitude: '8.78667',
    timezone,
  };
}

describe('skylinkAirportToRequest', () => {
  it('creates the airport from what SkyLink holds, without a boundary', () => {
    expect(skylinkAirportToRequest(skylink('Europe/Berlin'))).toEqual({
      icaoCode: 'EDDW',
      iataCode: 'BRE',
      name: 'Bremen',
      city: 'Bremen',
      country: 'DE',
      timezone: 'Europe/Berlin',
      continent: Continent.Europe,
      location: { latitude: 53.0475, longitude: 8.78667 },
      shape: null,
    });
  });

  it.each([
    ['America/New_York', Continent.NorthAmerica],
    ['America/Sao_Paulo', Continent.SouthAmerica],
    ['America/Argentina/Buenos_Aires', Continent.SouthAmerica],
    ['Asia/Tokyo', Continent.Asia],
    ['Australia/Sydney', Continent.Oceania],
    ['Africa/Nairobi', Continent.Africa],
  ])(
    'reads the continent of %s from its timezone area',
    (timezone, continent) => {
      expect(skylinkAirportToRequest(skylink(timezone)).continent).toBe(
        continent,
      );
    },
  );
});
