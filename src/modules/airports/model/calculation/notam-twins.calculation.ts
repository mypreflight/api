import { MINUTE_MS } from '../../../../core/utils/date';
import { NotamClassification } from '../notam-feed.model';
import { NotamTwinFacts } from '../airport-notam.model';

/**
 * The FAA files most US NOTAMs twice, for US and for international readers.
 * Both are stored, because each is cancelled by itself, and the international
 * one is shown: it carries a Q-code.
 */
export function withoutTwins<T extends NotamTwinFacts>(notams: T[]): T[] {
  const international = notams.filter(
    ({ classification }) =>
      classification === NotamClassification.International,
  );

  return notams.filter(
    (notam) =>
      notam.classification === null ||
      notam.classification === NotamClassification.International ||
      !international.some((other) => isTwin(notam, other)),
  );
}

function isTwin(one: NotamTwinFacts, other: NotamTwinFacts): boolean {
  return (
    minuteOf(one.dateEffective) === minuteOf(other.dateEffective) &&
    minuteOf(one.dateExpire) === minuteOf(other.dateExpire) &&
    isWithin(wordsOf(one.text), wordsOf(other.text))
  );
}

/** One of the two often opens with a word more: "OBST TOWER LGT", "TOWER LGT". */
function isWithin(one: string, other: string): boolean {
  return one.includes(other) || other.includes(one);
}

function minuteOf(time: Date | null): number | null {
  return time === null ? null : Math.floor(time.getTime() / MINUTE_MS);
}

function wordsOf(text: string): string {
  return text
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim();
}
