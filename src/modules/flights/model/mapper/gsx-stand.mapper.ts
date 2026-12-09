const DESIGNATIONS = new Set(['gate', 'parking', 'position', 'spot', 'stand']);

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
