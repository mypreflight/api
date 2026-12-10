import { standNamesFromGsxParking } from '../mapper/gsx-stand.mapper';
import { distanceMetres } from '../../../../core/utils/distance';
import { roundTo } from '../../../../core/utils/number';
import { Coordinates } from '../../../airports/model/airport.model';
import {
  NamedStand,
  STAND_POSITION_TOLERANCE_METRES,
} from '../gsx-stand.model';

export function matchGsxStand<T extends NamedStand>(
  parking: string,
  stands: T[],
): T | null {
  for (const name of standNamesFromGsxParking(parking)) {
    const key = comparable(name);

    if (key === '') {
      continue;
    }

    const matches = stands.filter((stand) => comparable(stand.name) === key);

    if (matches.length === 1) {
      return matches[0];
    }

    if (matches.length > 1) {
      return null;
    }
  }

  return null;
}

export function standCoordinatesFromGsx(
  stand: Coordinates | null,
  position: Coordinates | null,
): Coordinates | null {
  if (position === null) {
    return null;
  }

  if (
    stand !== null &&
    distanceMetres(stand, position) <= STAND_POSITION_TOLERANCE_METRES
  ) {
    return null;
  }

  return {
    latitude: roundTo(position.latitude, 6),
    longitude: roundTo(position.longitude, 6),
  };
}

function comparable(name: string): string {
  return name
    .toUpperCase()
    .replace(/[\s_-]+/g, '')
    .replace(/(^|\D)0+(?=\d)/g, '$1');
}
