import { YesOrNoString } from '../../../../core/types/monada';
import { FuelingOptions } from '../../../airports/model/parking-position.model';
import { GsxStandAttributes } from '../gsx-stand.model';

const DESIGNATIONS = new Set(['gate', 'parking', 'position', 'spot', 'stand']);
const MAX_WINGSPAN = /^max wingspan\s+(\d+(?:\.\d+)?)\s*m$/i;
const LARGEST_WINGSPAN_METRES = 100;

export function standNamesFromGsxParking(parking: string): string[] {
  const segments = parking.split('|');
  const words = segments[segments.length - 1]
    .split(/\s+/)
    .filter((word) => word !== '');

  if (words.length === 0) {
    return [];
  }

  let start = 0;

  while (
    start < words.length - 1 &&
    DESIGNATIONS.has(words[start].toLowerCase())
  ) {
    start += 1;
  }

  const names = [words.join(' ')];

  if (start > 0) {
    names.push(words.slice(start).join(' '));
  }

  return names;
}

export function standAttributesFromGsx(
  gateProperties: string[],
): GsxStandAttributes {
  const attributes: GsxStandAttributes = {};

  for (const property of gateProperties) {
    const text = property.trim().toLowerCase();
    const wingspan = MAX_WINGSPAN.exec(text);

    if (wingspan) {
      const metres = Math.floor(Number(wingspan[1]));

      if (metres >= 1 && metres <= LARGEST_WINGSPAN_METRES) {
        attributes.maxWingspan = metres;
      }
    }

    if (text === 'jetway') {
      attributes.bridge = YesOrNoString.Yes;
    }

    if (text === 'underground fuel') {
      attributes.fuelingOptions = FuelingOptions.Hydrant;
    }
  }

  return attributes;
}
