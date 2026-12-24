import { roundTo } from '../../../../core/utils/number';
import {
  Closure,
  ClosureExtent,
  ClosureFacility,
  NotamClosures,
} from '../closure.model';

type Place = {
  name: string;
  isMapped: boolean;
  next: number;
};

type Span = {
  extent: ClosureExtent;
  from: string | null;
  to: string | null;
  next: number;
};

type Item = Pick<Closure, 'facility' | 'name' | 'extent' | 'from' | 'to'>;

type ItemList = {
  items: Item[];
  next: number;
};

type Statement = {
  closures: Closure[];
  next: number;
};

const { Airport, Runway, Taxiway, Stand, Apron } = ClosureFacility;

const FACILITY_WORDS: Record<string, ClosureFacility> = {
  AD: Airport,
  AP: Airport,
  AERODROME: Airport,
  AIRPORT: Airport,
  RWY: Runway,
  RWYS: Runway,
  RY: Runway,
  RUNWAY: Runway,
  RUNWAYS: Runway,
  TWY: Taxiway,
  TWYS: Taxiway,
  TAXIWAY: Taxiway,
  TAXIWAYS: Taxiway,
  TXL: Taxiway,
  TXLS: Taxiway,
  TAXILANE: Taxiway,
  STAND: Stand,
  STANDS: Stand,
  PSN: Stand,
  POSITION: Stand,
  POSITIONS: Stand,
  APRON: Apron,
  APN: Apron,
  RAMP: Apron,
};

const STAND_PREFIXES = new Set([
  'ACFT',
  'AIRCRAFT',
  'PARKING',
  'PRKG',
  'STAND',
]);
const PART_PREFIXES = new Set([
  'PORTION',
  'SECN',
  'SECTION',
  'SEGMENT',
  'PART',
]);
const OPENING_WORDS = new Set(['CROSSOVER', 'THE']);
/** Equipment named by the runway it serves: "ILS RWY 18R U/S" closes no runway. */
const NAVAIDS = new Set([
  'ILS',
  'LOC',
  'GLS',
  'MLS',
  'DME',
  'VOR',
  'NDB',
  'ALS',
]);
/** An apron's lights or signs out of service leave the apron open. */
const EQUIPMENT = /^(LGT|LGTS|LIGHTS?|LIGHTING|SIGNS?|MARKINGS?|FLOODLIGHTS?)$/;
const COLOURS = new Set(['BLUE', 'ORANGE', 'GREEN', 'RED', 'YELLOW', 'WHITE']);
const VERBS = new Set(['IS', 'ARE']);
const ABEAM_WORDS = new Set(['ABEAM', 'ABM']);
const DIRECTIONS = new Set([
  'NORTH',
  'SOUTH',
  'EAST',
  'WEST',
  'N',
  'S',
  'E',
  'W',
  'NE',
  'NW',
  'SE',
  'SW',
]);
const BETWEEN_WORDS = new Set(['BTN', 'BTWN', 'BETWEEN', 'FROM', 'FM']);
const STRETCH_WORDS = new Set(['BTN', 'BTWN', 'BETWEEN']);
const BETWEEN_JOINERS = new Set(['AND', 'TO']);
const RANGE_WORDS = new Set(['THRU', 'THROUGH']);
const CLOSED_WORDS = new Set([
  'CLSD',
  'CLOSED',
  'UNSERVICEABLE',
  'UNAVAILABLE',
]);
/** "CLSD TO TFC BTN TWY A AND TWY B OPN": the stretch is what stays open. */
const OPEN_WORDS = new Set(['OPN', 'OPEN', 'IS', 'ARE', 'REMAINS']);
const LIMITING_WORDS = new Set([
  'TO',
  'FOR',
  'WHEN',
  'ON',
  'ACFT',
  'TRANSIENT',
]);
const EXCEPT_WORDS = new Set(['EXC', 'EXCEPT']);
/** Traffic a closure can be "to" and still be a closure to everyone. */
const ALL_TRAFFIC =
  /^(TO|FOR) (ALL )?(TFC|TRAFFIC|ALL|LANDING AND (TAKEOFF|TKOF)|LDG AND TKOF|TKOF AND LDG)\b/;
const EXCEPT_CROSSINGS = /^EXC(EPT)? (AT )?INT\b/;
/** A runway aircraft may still taxi on is closed to every takeoff and landing. */
const EXCEPT_TAXIING = /^EXC(EPT)? (FOR )?(TAX|TAXI|TAXIING|XNG|CROSSING)\b/;
const NOT_A_LIMIT =
  /^FOR ((?!DUE\b)\w+ ){0,3}(WORKS?|WIP|MAINT|MAINTENANCE|CONST)\b/;

const SENTENCE_BREAK = /(?<!\bNR)\.(?=\s|$)|;|\bRMK\b/;
const CLOSURE_MENTION = /(?<!\b(THAN|NOT) )\b(CLSD|CLOSED)\b/;
const CLOSURE_CONDITION =
  /\bWHEN (RWYS? |TWYS? )?[A-Z0-9/]+ (IS |ARE )?(CLSD|CLOSED)\b/g;
/** The Q-codes of a closed aerodrome, apron, stand, runway, taxiway or exit. */
const CLOSURE_QCODE = /^Q(FA|MN|MP|MR|MX|MY)LC$/;
const GROUND_MENTION =
  /\b(RWYS?|RUNWAYS?|TWYS?|TAXIWAYS?|TXLS?|TAXILANES?|STANDS?|PARKING|APRON|APN|RAMP|PADS?|RUN ?UP|HOLD(ING)? BAYS?)\b|\b[A-Z]{1,2}\d{0,2} INT (CLSD|CLOSED)\b|\b(AD|AP|AIRPORT)( \w+)? (CLSD|CLOSED)\b/;
const RUNWAY_NAME = /^(\d{1,2})([LCR])?$/;
const OPPOSITE_SIDES: Record<string, string> = { L: 'R', C: 'C', R: 'L' };
const TAXIWAY_NAME = /^[A-Z]{1,3}\d{0,2}[A-Z]?$/;
const STAND_NAME = /^[A-Z]{0,2}\d{1,4}[A-Z]{0,2}$/;
/** "41-47", a run of stands. */
const STAND_RANGE = /^([A-Z]{0,2}\d{1,4})-([A-Z]{0,2}\d{1,4})$/;
const NUMBER = /^\d+$/;
const DISTANCE = /^\d+(M|FT|MTR)$/;
const WINGSPAN =
  /\bWINGSPAN (?:OF )?(?:MORE|GREATER|LARGER|WIDER|OVER|EXCEEDING)(?: THAN)? (\d+) ?(FT|M)\b/;
const METRES_PER_FOOT = 0.3048;
const PLACE_WORDS = 5;
const APRON_WORDS = 7;

/**
 * Reads what a NOTAM closes on the ground. It never guesses: a closure in words
 * it doesn't know, or one only the Q-code tells, leaves the NOTAM marked as not
 * understood.
 */
export function readNotamClosures(text: string, qcode = ''): NotamClosures {
  const closures: Closure[] = [];
  let isUnderstood = true;

  for (const sentence of sentencesOf(text)) {
    const tokens = tokenize(sentence);
    let read = 0;
    let at = 0;

    while (at < tokens.length) {
      const statement = startsStatement(tokens, at, read)
        ? statementAt(tokens, at)
        : null;

      if (statement === null) {
        at++;
        continue;
      }

      closures.push(...statement.closures);
      at = statement.next;
      read = at;
    }

    const rest = tokens
      .slice(read)
      .join(' ')
      .replace(/ \/ /g, '/')
      .replace(CLOSURE_CONDITION, '');

    isUnderstood &&= !(CLOSURE_MENTION.test(rest) && GROUND_MENTION.test(rest));
  }

  isUnderstood &&= closures.length > 0 || !CLOSURE_QCODE.test(qcode);

  return {
    closures: withoutRepeats(closures.flatMap(withOtherEnd)),
    isUnderstood,
  };
}

/** "RWY 31 CLSD" closes the strip, so runway 13 too, unless it is only to some. */
function withOtherEnd(closure: Closure): Closure[] {
  const [, number, side] = RUNWAY_NAME.exec(closure.name) ?? [];
  const isStripClosed =
    closure.facility === Runway &&
    closure.extent === ClosureExtent.Whole &&
    !closure.isLimited;

  if (!isStripClosed || number === undefined) {
    return [closure];
  }

  const opposite = String(((Number(number) + 17) % 36) + 1).padStart(2, '0');
  const name = `${opposite}${OPPOSITE_SIDES[side ?? ''] ?? ''}`;

  return [closure, { ...closure, name }];
}

function sentencesOf(text: string): string[] {
  return text
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .replace(/&(APOS|QUOT|#39);|['"`]/g, '')
    .replace(/\bU\/S\b/g, 'UNSERVICEABLE')
    .replace(/\bNOT (AVBL|AVAILABLE)\b/g, 'UNAVAILABLE')
    .replace(/\b(RWYS?|RY|RUNWAYS?|TWYS?)(?=\d)/g, '$1 ')
    .split(SENTENCE_BREAK);
}

function tokenize(sentence: string): string[] {
  return (
    sentence
      .replace(/\bNR\./g, ' ')
      .match(/[A-Z0-9]+(?:-[A-Z0-9]+)*|[,()/:]/g) ?? []
  );
}

function statementAt(tokens: string[], at: number): Statement | null {
  let start = at;
  let isPart = false;

  if (tokens[start] === 'A' && PART_PREFIXES.has(tokens[start + 1])) {
    start++;
  }

  if (PART_PREFIXES.has(tokens[start]) && tokens[start + 1] === 'OF') {
    isPart = true;
    start += 2;
  }

  start = skip(tokens, start, OPENING_WORDS);

  const list =
    airportAt(tokens, start) ??
    itemsAt(tokens, start) ??
    apronAt(tokens, start);

  if (list === null) {
    return null;
  }

  /** "TWY A NORTH CLSD BTN C AND E": the side matters only without a stretch. */
  const isSide = DIRECTIONS.has(tokens[list.next] ?? '');
  const closed = skip(tokens, isSide ? list.next + 1 : list.next, VERBS);

  if (!CLOSED_WORDS.has(tokens[closed] ?? '')) {
    return null;
  }

  if (
    tokens[closed] === 'UNSERVICEABLE' &&
    tokens.slice(0, at).some((token) => isEquipment(token))
  ) {
    return null;
  }

  /** "AD NOT AVBL AS ALTERNATE" is about planning, not about the ground. */
  if (tokens[closed] === 'UNAVAILABLE' && tokens[closed + 1] === 'AS') {
    return null;
  }

  const beside = spanAt(tokens, closed + 1);
  const limit = beside?.next ?? closed + 1;
  const span = beside ?? stretchAfterLimit(tokens, limit);
  const next = span?.next ?? limit;

  /** "CLSD BTN" two places nobody can read is still only a part of it. */
  isPart ||=
    span === null && (isSide || STRETCH_WORDS.has(tokens[limit] ?? ''));

  return {
    closures: list.items.map((item) => ({
      ...item,
      ...(span && item.extent === ClosureExtent.Whole && spanOnly(span)),
      ...(isPart &&
        item.extent === ClosureExtent.Whole && { extent: ClosureExtent.Part }),
      isLimited: limits(tokens, limit, item.facility),
      maxWingspan: wingspanAt(tokens, limit),
    })),
    next,
  };
}

/** "WDI RWY 26 U/S": out of service is the windsock, not the runway. */
function isEquipment(token: string): boolean {
  return EQUIPMENT.test(token) || /^[A-Z]{3}$/.test(token);
}

function airportAt(tokens: string[], at: number): ItemList | null {
  if (FACILITY_WORDS[tokens[at]] !== Airport) {
    return null;
  }

  const next = FACILITY_WORDS[tokens[at + 1]] === Airport ? at + 2 : at + 1;

  return { items: [wholeOf(Airport, 'AD')], next };
}

function itemsAt(tokens: string[], at: number): ItemList | null {
  let facility = facilityAt(tokens, at);

  if (facility === null || facility.kind === Airport) {
    return null;
  }

  const items: Item[] = [];
  let next = facility.next;
  /** "A7 AND INT TWY A2 CLSD" closes A2 where they meet, not all of it. */
  let isIntersection = tokens[at] === 'INT';

  for (;;) {
    const names = namesAt(tokens, next, facility.kind);

    if (names === null) {
      return null;
    }

    const span = spanAt(tokens, names.next);

    items.push(
      ...names.names.map((name) => ({
        ...wholeOf(facility!.kind, name),
        ...(isIntersection && { extent: ClosureExtent.Part }),
        ...(span && spanOnly(span)),
      })),
    );
    next = span?.next ?? names.next;

    const joined = afterJoiners(tokens, next);
    const other = facilityAt(tokens, joined);

    if (joined === next) {
      return { items, next };
    }

    if (other !== null && other.kind !== Airport && other.kind !== Apron) {
      isIntersection ||= tokens[joined] === 'INT';
      facility = other;
      next = other.next;
    } else if (namesAt(tokens, joined, facility.kind) !== null) {
      next = joined;
    } else {
      const apron = apronAt(tokens, joined);

      return apron && { items: [...items, ...apron.items], next: apron.next };
    }
  }
}

function apronAt(tokens: string[], at: number): ItemList | null {
  const words: string[] = [];
  let next = at;

  while (next < tokens.length && !CLOSED_WORDS.has(tokens[next])) {
    if (words.length === APRON_WORDS || !/^[A-Z0-9-]+$/.test(tokens[next])) {
      return null;
    }

    words.push(tokens[next]);
    next++;
  }

  const isPart = words.some(
    (word, index) => DIRECTIONS.has(word) && index === words.length - 2,
  );
  const isNamed =
    words.some((word) => FACILITY_WORDS[word] === Apron) &&
    !words.some(
      (word) =>
        EQUIPMENT.test(word) ||
        [Runway, Taxiway].includes(FACILITY_WORDS[word]),
    );

  if (!isNamed) {
    return null;
  }

  const first = words.findIndex((word) => FACILITY_WORDS[word] === Apron);
  const name = words
    .slice(first <= 1 && first < words.length - 1 ? first + 1 : 0)
    .join(' ');

  return {
    items: [
      {
        ...wholeOf(Apron, name),
        extent: isPart ? ClosureExtent.Part : ClosureExtent.Whole,
      },
    ],
    next,
  };
}

type FacilityWord = {
  kind: ClosureFacility;
  next: number;
};

function facilityAt(tokens: string[], at: number): FacilityWord | null {
  let next = skip(tokens, at, new Set(['INT']));

  if (tokens[next] === 'RWY' && tokens[next + 1] === 'EXIT') {
    return { kind: Taxiway, next: next + 2 };
  }

  if (
    tokens[next] === 'APRON' &&
    FACILITY_WORDS[tokens[next + 1]] === Taxiway
  ) {
    next++;
  }

  while (
    STAND_PREFIXES.has(tokens[next] ?? '') &&
    FACILITY_WORDS[tokens[next + 1]] === Stand
  ) {
    next++;
  }

  const kind = FACILITY_WORDS[tokens[next] ?? ''];

  if (kind === undefined) {
    return null;
  }

  while (FACILITY_WORDS[tokens[next + 1] ?? ''] === kind) {
    next++;
  }

  return { kind, next: next + 1 };
}

type Names = {
  names: string[];
  next: number;
};

function namesAt(
  tokens: string[],
  at: number,
  kind: ClosureFacility,
): Names | null {
  const first = nameAt(tokens, at, kind);

  if (first === null) {
    return null;
  }

  if (kind === Runway && tokens[first.next] === '/') {
    const second = nameAt(tokens, first.next + 1, kind);

    return second && { names: [first.name, second.name], next: second.next };
  }

  const [, from, to] =
    (kind === Stand && STAND_RANGE.exec(tokens[at] ?? '')) || [];

  if (from !== undefined) {
    const stands = rangeOf(from, to);

    return stands && { names: stands, next: at + 1 };
  }

  if (!RANGE_WORDS.has(tokens[first.next] ?? '')) {
    return { names: [first.name], next: first.next };
  }

  const last = nameAt(tokens, first.next + 1, kind);
  const names = last && rangeOf(first.name, last.name);

  return names && { names, next: last.next };
}

function nameAt(
  tokens: string[],
  at: number,
  kind: ClosureFacility,
): Place | null {
  const token = tokens[at] ?? '';

  switch (kind) {
    case Runway: {
      const match = RUNWAY_NAME.exec(token);

      return match === null || Number(match[1]) > 36
        ? null
        : mapped(`${match[1].padStart(2, '0')}${match[2] ?? ''}`, at + 1);
    }
    case Stand:
      return STAND_NAME.test(token) || STAND_RANGE.test(token)
        ? mapped(token, at + 1)
        : null;
    case Taxiway:
      if (token === 'LINK' && NUMBER.test(tokens[at + 1] ?? '')) {
        return mapped(`LINK ${tokens[at + 1]}`, at + 2);
      }

      return TAXIWAY_NAME.test(token) &&
        !CLOSED_WORDS.has(token) &&
        !BETWEEN_WORDS.has(token) &&
        !ABEAM_WORDS.has(token) &&
        FACILITY_WORDS[token] === undefined
        ? withColour(tokens, token, at + 1)
        : null;
    default:
      return null;
  }
}

/** Painted lines beside a taxiway carry its name and a colour: "Z BLUE 1". */
function withColour(tokens: string[], name: string, at: number): Place {
  if (!COLOURS.has(tokens[at] ?? '')) {
    return mapped(name, at);
  }

  return NUMBER.test(tokens[at + 1] ?? '')
    ? mapped(`${name} ${tokens[at]} ${tokens[at + 1]}`, at + 2)
    : mapped(`${name} ${tokens[at]}`, at + 1);
}

/** What follows a name or "closed": "BTN A AND B", "SOUTH OF DP2", "(INT OF B3)". */
function spanAt(tokens: string[], at: number): Span | null {
  if (tokens[at] === '(') {
    const inside = spanAt(tokens, at + 1);

    return inside !== null && tokens[inside.next] === ')'
      ? { ...inside, next: inside.next + 1 }
      : null;
  }

  if (tokens[at] === 'INT' && tokens[at + 1] === 'OF') {
    const place = placeAt(tokens, at + 2);

    return place && part(place.name, null, place.next);
  }

  if (DIRECTIONS.has(tokens[at] ?? '')) {
    if (tokens[at + 1] === 'OF') {
      const place = placeAt(tokens, at + 2);

      return place && part(place.name, null, place.next);
    }

    return DISTANCE.test(tokens[at + 1] ?? '')
      ? part(null, null, at + 2)
      : null;
  }

  if (ABEAM_WORDS.has(tokens[at] ?? '')) {
    return part(null, null, endOfAbeam(tokens, at + 1));
  }

  if (!BETWEEN_WORDS.has(tokens[at] ?? '')) {
    return null;
  }

  const from = placeAt(tokens, at + 1);

  if (from === null || !BETWEEN_JOINERS.has(tokens[from.next] ?? '')) {
    return null;
  }

  const to = placeAt(tokens, from.next + 1);

  if (to === null) {
    return null;
  }

  const rest = spanAt(tokens, to.next);

  if (rest !== null || !from.isMapped || !to.isMapped) {
    return part(from.name, to.name, rest?.next ?? to.next);
  }

  return {
    extent: ClosureExtent.Between,
    from: from.name,
    to: to.name,
    next: to.next,
  };
}

/** "TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y": who, then where. */
function stretchAfterLimit(tokens: string[], at: number): Span | null {
  if (!LIMITING_WORDS.has(tokens[at] ?? '')) {
    return null;
  }

  const between = tokens.findIndex(
    (token, index) => index > at && BETWEEN_WORDS.has(token),
  );
  const isOwn =
    between !== -1 &&
    FACILITY_WORDS[tokens[between + 1] ?? ''] !== undefined &&
    tokens
      .slice(at, between)
      .every(
        (token) =>
          token !== ',' &&
          !CLOSED_WORDS.has(token) &&
          FACILITY_WORDS[token] === undefined,
      );
  const span = isOwn ? spanAt(tokens, between) : null;

  return span?.extent === ClosureExtent.Between &&
    !OPEN_WORDS.has(tokens[span.next] ?? '')
    ? span
    : null;
}

/** "ABM STANDS A3, A4 AND A5" runs to the verb or to the next facility. */
function endOfAbeam(tokens: string[], at: number): number {
  let next = at;

  while (
    next < tokens.length &&
    !CLOSED_WORDS.has(tokens[next]) &&
    !VERBS.has(tokens[next]) &&
    tokens[next] !== 'DUE' &&
    [undefined, Stand].includes(FACILITY_WORDS[tokens[next]])
  ) {
    next++;
  }

  while (next > at && [',', 'AND'].includes(tokens[next - 1])) {
    next--;
  }

  return next;
}

function placeAt(tokens: string[], at: number): Place | null {
  let start = at;

  if (DISTANCE.test(tokens[start] ?? '')) {
    start = skip(tokens, start + 1, new Set(['AFT', 'BFR', 'BEFORE', 'AFTER']));
  }

  start = skip(tokens, start, new Set(['INT', 'OF', 'APCH', 'DEP', 'END']));

  const facility = facilityAt(tokens, start);
  const kind = facility?.kind ?? Taxiway;

  if (kind === Runway || kind === Taxiway) {
    const names = nameAt(tokens, facility?.next ?? start, kind);
    const isLoose =
      facility === null && !endsPlace(tokens[names?.next ?? tokens.length]);

    if (names !== null && !isLoose) {
      const hasOtherEnd =
        kind === Runway &&
        tokens[names.next] === '/' &&
        RUNWAY_NAME.test(tokens[names.next + 1] ?? '');

      return hasOtherEnd ? { ...names, next: names.next + 2 } : names;
    }
  }

  const words: string[] = [];

  while (
    words.length < PLACE_WORDS &&
    start + words.length < tokens.length &&
    !endsPlace(tokens[start + words.length])
  ) {
    words.push(tokens[start + words.length]);
  }

  return words.length === 0
    ? null
    : {
        name: words.join(' '),
        isMapped: false,
        next: start + words.length,
      };
}

function endsPlace(token: string | undefined): boolean {
  return (
    token === undefined ||
    CLOSED_WORDS.has(token) ||
    BETWEEN_JOINERS.has(token) ||
    [',', ')', 'DUE'].includes(token)
  );
}

function limits(
  tokens: string[],
  at: number,
  facility: ClosureFacility,
): boolean {
  const rest = tokens.slice(at).join(' ');

  if (
    LIMITING_WORDS.has(tokens[at] ?? '') &&
    !ALL_TRAFFIC.test(rest) &&
    !NOT_A_LIMIT.test(rest)
  ) {
    return true;
  }

  return exceptionsFrom(tokens, at).some(
    (exception) =>
      !EXCEPT_CROSSINGS.test(exception) &&
      !(facility === Runway && EXCEPT_TAXIING.test(exception)),
  );
}

/** "TO ACFT WINGSPAN MORE THAN 118FT", up to the next closure. */
function wingspanAt(tokens: string[], at: number): number | null {
  const match = WINGSPAN.exec(statementFrom(tokens, at).join(' '));

  return (
    match &&
    roundTo(Number(match[1]) * (match[2] === 'FT' ? METRES_PER_FOOT : 1), 1)
  );
}

/** What each "except" of the statement says, up to the next closure. */
function exceptionsFrom(tokens: string[], at: number): string[] {
  const statement = statementFrom(tokens, at);

  return statement.flatMap((token, index) =>
    EXCEPT_WORDS.has(token) ? [statement.slice(index).join(' ')] : [],
  );
}

function statementFrom(tokens: string[], at: number): string[] {
  const following = tokens.findIndex(
    (token, index) => index >= at && CLOSED_WORDS.has(token),
  );

  return tokens.slice(at, following === -1 ? undefined : following);
}

/** A facility named after "of", "at" or "for" is where something else is. */
function startsStatement(tokens: string[], at: number, read: number): boolean {
  const before = tokens.slice(read, at);
  const isAfterList = before.length > 0 && [',', ':'].includes(before.at(-1)!);
  const isAfterSchedule = before.every(
    (token, index) =>
      SCHEDULE_TOKEN.test(token) ||
      (read === 0 &&
        index === 0 &&
        /^[A-Z]{3}$/.test(token) &&
        !NAVAIDS.has(token)),
  );

  return isAfterSchedule || (isAfterList && !hasOpenClause(before));
}

const SCHEDULE_TOKEN =
  /^(,|AND|DAILY|DLY|EV|H24|(MON|TUE|WED|THU|FRI|SAT|SUN)(-(MON|TUE|WED|THU|FRI|SAT|SUN))?|(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)|\d[\d-]*|\/|[A-Z]{3}-?\d+|\d+-[A-Z]{3}|S[RS]-S[RS])$/;

function hasOpenClause(before: string[]): boolean {
  return FACILITY_WORDS[before[0]] === Taxiway && !before.includes('WIP');
}

function rangeOf(first: string, last: string): string[] | null {
  const [, prefix, from] = /^([A-Z]*)(\d+)$/.exec(first) ?? [];
  const [, lastPrefix, to] = /^([A-Z]*)(\d+)$/.exec(last) ?? [];

  if (from === undefined || to === undefined || prefix !== lastPrefix) {
    return null;
  }

  const count = Number(to) - Number(from) + 1;

  return count < 1 || count > 60
    ? null
    : Array.from(
        { length: count },
        (_, index) =>
          `${prefix}${String(Number(from) + index).padStart(from.length, '0')}`,
      );
}

function wholeOf(facility: ClosureFacility, name: string): Item {
  return { facility, name, extent: ClosureExtent.Whole, from: null, to: null };
}

function part(from: string | null, to: string | null, next: number): Span {
  return { extent: ClosureExtent.Part, from, to, next };
}

function spanOnly({ extent, from, to }: Span): Omit<Span, 'next'> {
  return { extent, from, to };
}

function mapped(name: string, next: number): Place {
  return { name, isMapped: true, next };
}

function afterJoiners(tokens: string[], at: number): number {
  return skip(tokens, at, new Set([',', 'AND', '/']));
}

function skip(tokens: string[], at: number, words: Set<string>): number {
  let next = at;

  while (words.has(tokens[next] ?? '')) {
    next++;
  }

  return next;
}

/** A facility closed whole says all that a closure of part of it does. */
function withoutRepeats(closures: Closure[]): Closure[] {
  const whole = new Set(
    closures
      .filter(
        ({ extent, isLimited }) => extent === ClosureExtent.Whole && !isLimited,
      )
      .map(({ facility, name }) => `${facility} ${name}`),
  );

  return closures.filter(
    (closure, index) =>
      ((closure.extent === ClosureExtent.Whole && !closure.isLimited) ||
        !whole.has(`${closure.facility} ${closure.name}`)) &&
      closures.findIndex(
        (other) => JSON.stringify(other) === JSON.stringify(closure),
      ) === index,
  );
}
