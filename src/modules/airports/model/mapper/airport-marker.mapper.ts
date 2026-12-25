import { toCountryRef } from '../../../countries/model/mapper/country.mapper';
import { AirportMarkerView } from '../../infra/database/airports.repository';
import { AirportMarker } from '../airport-marker.model';
import { AerodromeType, Coordinates, DataQuality } from '../airport.model';
import { toAnnualPassengers } from './annual-passengers.mapper';
import { hasCoordinates } from '../calculation/nearest-airports.calculation';

// An airport whose location can't be drawn is left off the map.
export function toAirportMarkers(rows: AirportMarkerView[]): AirportMarker[] {
  return rows.flatMap((row) => {
    const {
      annualPassengers,
      annualPassengersYear,
      annualPassengersSource,
      ...fields
    } = row;
    const location = row.location as unknown as Coordinates;

    if (!hasCoordinates(location)) {
      return [];
    }

    return [
      {
        ...fields,
        location,
        country: toCountryRef(row.country),
        dataQuality: row.dataQuality as DataQuality,
        aerodromeType: row.aerodromeType as AerodromeType | null,
        annualPassengers: toAnnualPassengers({
          annualPassengers,
          annualPassengersYear,
          annualPassengersSource,
        }),
      },
    ];
  });
}
