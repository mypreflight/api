import { standNamesFromGsxParking } from '../mapper/gsx-stand.mapper';

export type NamedStand = {
  id: string;
  name: string;
};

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

function comparable(name: string): string {
  return name
    .toUpperCase()
    .replace(/[\s_-]+/g, '')
    .replace(/(^|\D)0+(?=\d)/g, '$1');
}
