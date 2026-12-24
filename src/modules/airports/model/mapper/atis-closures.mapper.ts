import { Closure, NotamClosures } from '../closure.model';
import { AtisClosure } from '../notam-fact.model';
import { readNotamClosures } from './notam-closures.mapper';

const LETTERS: Record<string, string> = {
  ALPHA: 'A',
  ALFA: 'A',
  BRAVO: 'B',
  CHARLIE: 'C',
  DELTA: 'D',
  ECHO: 'E',
  FOXTROT: 'F',
  GOLF: 'G',
  HOTEL: 'H',
  INDIA: 'I',
  JULIET: 'J',
  JULIETT: 'J',
  KILO: 'K',
  LIMA: 'L',
  MIKE: 'M',
  NOVEMBER: 'N',
  OSCAR: 'O',
  PAPA: 'P',
  QUEBEC: 'Q',
  ROMEO: 'R',
  SIERRA: 'S',
  TANGO: 'T',
  UNIFORM: 'U',
  VICTOR: 'V',
  WHISKEY: 'W',
  WHISKY: 'W',
  XRAY: 'X',
  YANKEE: 'Y',
  ZULU: 'Z',
};
const LETTER = Object.keys(LETTERS).join('|');
/** "PAPA", "MIKE BRAVO", "TANGO 1". */
const SPOKEN_TAXIWAY = new RegExp(
  `\\b(${LETTER})(?: (${LETTER}))?(?: (\\d{1,2})(?! ?(?:LEFT|RIGHT|CENTER|CENTRE)\\b))?\\b`,
  'g',
);
/** "RUNWAY 2 2 LEFT", read out digit by digit. */
const SPACED_RUNWAY = /\b([0-3]) (\d) (LEFT|RIGHT|CENTER|CENTRE)\b/g;
const SPOKEN_RUNWAY = /\b(\d{1,2}) (LEFT|RIGHT|CENTER|CENTRE)\b/g;
/** "25L 7R CLSD", ends with nothing between them. */
const RUNWAY_PAIR = /\b(\d{1,2}[LRC]) (?=\d{1,2}[LRC]\b)/g;
/** "A 5, A 6 CLSD", letters and number apart. */
const SPACED_TAXIWAY = /\b([A-Z]) (\d{1,2})(?=,| (?:AND|TO|CLSD|CLOSED)\b)/g;
/** The FAA's digital ATIS breaks lines with a comma: "CLSD BTN TWY, S AND". */
const STRAY_COMMA =
  /\b(TWYS?|TAXIWAYS?|RWYS?|RY|RUNWAYS?|BTN|BTWN|BETWEEN|OF)(?: ?,)+|,(?= ?(?:BTN|BTWN|BETWEEN)\b)/g;
/** "V CLSD, B CLSD BTN TWY E AND TWY G": a letter alone is a taxiway. */
const BARE_TAXIWAY =
  /(^|[.,;] ?)([A-Z]\d{0,2}|([A-Z])\3)(?= (?:(?:IS|ARE) )?(?:CLSD|CLOSED|BTN|BTWN|BETWEEN)\b)/g;
/** "FEDEX RAMP CONTROL CLOSED", "SJC TWR CLSD": a service, not the ground. */
const CLOSED_SERVICE =
  /[^.,;]*\b(CONTROL|TWR|TOWER|FREQ|FREQUENCY|GATE HOLD|CLNC|CLEARANCE)( IS)? (CLSD|CLOSED)\b/g;
const SENTENCE_BREAK = /\.(?!\d)|;/;
/** What an ATIS says before its notices: "NOTAMS... RY 4L CLSD". */
const NOTICE_WORDS =
  /\b(NOTICES? TO AIR ?(MEN|MISSIONS)|NOTAMS?|NOTICE|ATTENTION|ATTN|CAUTION|WARN(?:ING)?|ADVISORY|BE ADVISED|PLEASE NOTE)\b[:,]?/g;

/** Words between a runway and "closed" that say nothing about it. */
const FILLER_WORDS = /\b(NOW|ALSO|CURRENTLY|TEMPORARILY|TEMPO)\b ?/g;
/** "CLSD UNTIL 1000Z", "CLSD, OPENS AT 1200Z": closed now. */
const REOPENING =
  /,? ?\b(UNTIL|TILL?|(RE)?OPEN(S|ING)?( AT)?|EXPECTED TO (RE)?OPEN( AT)?) \d{4}( ?Z| ZULU| ?UTC)?\b/g;
/** Closed at some hours, or only later: "CLSD 0200-1000", "WILL BE CLSD". */
const TIMED_CLOSURE =
  /\b(CLSD|CLOSED)\b.*(?<!\b(QNH|QFE|ALTIMETER|RVR|VISIBILITY|INFO [A-Z]) ?)(\b\d{4}( ?Z| ZULU| ?UTC)?\b|\b(DAILY|DLY|NIGHTLY)\b)|\b(WILL|EXPECTED TO|PLANNED TO) (BE )?(CLOSE|CLSD|CLOSED)\b/;
const NEXT_FACILITY = /, ?(?=(?:TWYS?|TAXIWAYS?|RWYS?|RY|RUNWAYS?)\b)/;
/** The same break in an ATIS as published, before its words are changed. */
const NEXT_NOTICE =
  /, ?(?=(?:TWYS?|TAXIWAYS?|RWYS?|RY|RUNWAYS?)\b[^,]*\b(?:CLSD|CLOSED|OUT OF SERVICE|OTS)\b)/i;
/** "NUMEROUS TWY CLOSURES": which ones, the ATIS doesn't say. */
const UNNAMED_CLOSURES = /\b(TWY|TAXIWAY|RWY|RUNWAY|APRON|RAMP) CLOSURES?\b/;

/**
 * Reads what an ATIS closes now, by the same rules as a NOTAM: the text is only
 * put into a NOTAM's words first. A closure with hours, or one still to come, is
 * left unread, because an ATIS carries no dates to tell whether it holds.
 */
export function readAtisClosures(content: string): NotamClosures {
  const statements = toNotamWords(content)
    .split(SENTENCE_BREAK)
    .map((sentence) => sentence.split(NEXT_FACILITY));
  const current = statements
    .map((sentence) =>
      sentence.filter((statement) => !TIMED_CLOSURE.test(statement)).join(', '),
    )
    .join('. ');
  const isEveryStatementCurrent = !statements
    .flat()
    .some((statement) => TIMED_CLOSURE.test(statement));
  const { closures, isUnderstood } = readNotamClosures(current);

  return {
    closures,
    isUnderstood:
      isUnderstood &&
      isEveryStatementCurrent &&
      !UNNAMED_CLOSURES.test(current),
  };
}

/**
 * Each closure with the words that make it, as published. A sentence is quoted
 * only when it reads as that closure on its own, the shortest part first, so a
 * pilot is never shown words that say something else.
 */
export function quoteAtisClosures(
  content: string,
  closures: Closure[],
): AtisClosure[] {
  const sentences = content.split(SENTENCE_BREAK);
  const passages = [
    ...sentences.flatMap((sentence) => sentence.split(NEXT_NOTICE)),
    ...sentences,
  ].map((words) => {
    const text = words.replace(/\s+/g, ' ').trim();
    return { text, closures: readAtisClosures(text).closures };
  });

  return closures.map((closure) => ({
    ...closure,
    text:
      passages.find((passage) =>
        passage.closures.some((read) => isSameClosure(read, closure)),
      )?.text ?? null,
  }));
}

function isSameClosure(one: Closure, other: Closure): boolean {
  return (
    one.facility === other.facility &&
    one.name === other.name &&
    one.extent === other.extent &&
    one.from === other.from &&
    one.to === other.to &&
    one.isLimited === other.isLimited &&
    one.maxWingspan === other.maxWingspan
  );
}

function toNotamWords(content: string): string {
  return content
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .replace(/\bX-RAY\b/g, 'XRAY')
    .replace(/\.{2,}/g, '. ')
    .replace(NOTICE_WORDS, '. ')
    .replace(FILLER_WORDS, '')
    .replace(/\bOUT OF SERVICE\b|\bOTS\b/g, 'U/S')
    .replace(SPACED_RUNWAY, '$1$2 $3')
    .replace(
      SPOKEN_RUNWAY,
      (_, number: string, side: string) => `${number}${side[0]}`,
    )
    .replace(
      SPOKEN_TAXIWAY,
      (_, first: string, second?: string, number?: string) =>
        `${LETTERS[first]}${second ? LETTERS[second] : ''}${number ?? ''}`,
    )
    .replace(RUNWAY_PAIR, '$1, ')
    .replace(SPACED_TAXIWAY, '$1$2')
    .replace(STRAY_COMMA, '$1')
    .replace(BARE_TAXIWAY, '$1TWY $2')
    .replace(CLOSED_SERVICE, '')
    .replace(REOPENING, '');
}
