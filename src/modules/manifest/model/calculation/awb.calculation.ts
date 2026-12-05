import { AWB_PREFIXES } from '../awb.model';

const SERIAL_LENGTH = 7;
const SERIAL_CEILING = 10 ** SERIAL_LENGTH;
const CHECK_MODULUS = 7;

export function checkDigitOf(serial: string): number {
  return Number(serial) % CHECK_MODULUS;
}

export function awbPrefixFor(iataCode: string): string {
  const published = AWB_PREFIXES[iataCode];

  if (published) {
    return published;
  }

  const seed = [...iataCode].reduce(
    (sum, character) => sum * 31 + character.charCodeAt(0),
    7,
  );
  const known = new Set(Object.values(AWB_PREFIXES));

  for (let attempt = 0; attempt < 900; attempt++) {
    const candidate = String(((seed + attempt) % 900) + 100);

    if (!known.has(candidate)) {
      return candidate;
    }
  }

  return '999';
}

export function formatAwb(prefix: string, serial: string): string {
  return `${prefix}-${serial}${checkDigitOf(serial)}`;
}

export function generateAwb(prefix: string, roll: number): string {
  const serial = String(Math.floor(roll * SERIAL_CEILING)).padStart(
    SERIAL_LENGTH,
    '0',
  );

  return formatAwb(prefix, serial);
}

export function prefixOf(awb: string): string {
  return awb.slice(0, 3);
}

export function serialOf(awb: string): string {
  return awb.slice(4, 4 + SERIAL_LENGTH);
}
