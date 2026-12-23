import { toCountryRef } from '../../../countries/model/mapper/country.mapper';
import { AirportMarkerView } from '../../infra/database/airports.repository';
import { AirportMarker } from '../airport-marker.model';
import { Coordinates } from '../airport.model';
import { hasCoordinates } from '../calculation/nearest-airports.calculation';

// An airport whose location can't be drawn is left off the map.
export function toAirportMarkers(rows: AirportMarkerView[]): AirportMarker[] {
  return rows.flatMap(({ groundDetail, ...row }) => {
    const location = row.location as unknown as Coordinates;

    if (!hasCoordinates(location)) {
      return [];
    }

    return [
      {
        ...row,
        location,
        country: toCountryRef(row.country),
        hasGroundDetail: groundDetail !== null,
      },
    ];
  });
}
