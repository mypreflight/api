import { NotamTwinFacts } from '../airport-notam.model';

/**
 * How the FAA's own checks of its NOTAM system read. "ON TEST" is not one: an
 * ILS on test is real. Neither is an apron for engine tests.
 */
const TEST_MESSAGE =
  /\bAUTOMATED TEST\b|\bALLOWED SPECIAL CHARS\b|^(TWY TEST TAXIWAY|APRON TEST APRON)\b|^REGRESSION TEST\.?$/;

/** The FAA's feed carries messages that only test it: "AD CLSD AUTOMATED TEST". */
export function withoutTests<T extends Pick<NotamTwinFacts, 'text'>>(
  notams: T[],
): T[] {
  return notams.filter(({ text }) => !TEST_MESSAGE.test(lineOf(text)));
}

function lineOf(text: string): string {
  return text.toUpperCase().replace(/\s+/g, ' ').trim();
}
