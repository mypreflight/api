import {
  DistancesFact,
  DistanceUnit,
  NotamFactKind,
  RenameFact,
  SurfaceFact,
} from '../notam-fact.model';
import { ClosureFacility } from '../closure.model';
import { placeIn, runwaysIn } from './notam-text.mapper';

const FICON =
  /^(.*?) ?FICON (?:(\d)\/(\d)\/(\d) )?(.*?)(?: OBS AT (\d{2})(\d{2})(\d{2})(\d{2})(\d{2}))?\.?$/;
const RENAME =
  /\b(TWY|TXL|RWY) ([A-Z0-9/]+) (?:CHANGED TO|RENAMED(?: TO| AS)?|REDESIGNATED(?: TO| AS)?) \1 ([A-Z0-9/]+)(?![,A-Z0-9])/g;
const DEPOSIT =
  '(?:NR|DRY(?: SNOW)?(?: ON TOP OF (?:COMPACTED SNOW|ICE))?|WET(?: SNOW| ICE)?(?: ON TOP OF (?:COMPACTED SNOW|ICE))?|WATER ON TOP OF COMPACTED SNOW|STANDING WATER|SLIPPERY WET|COMPACTED SNOW|FROST|ICE|SLUSH)';
/** One runway of a snow report: "12231204 08 5/5/5 100/100/100 NR/NR/NR WET/WET/WET". */
const SNOWTAM_RUNWAY = new RegExp(
  String.raw`\b(\d{2})(\d{2})(\d{2})(\d{2}) (\d{2}[LCR]?) (\d)\/(\d)\/(\d) (\S+\/\S+\/\S+) \S+\/\S+\/\S+ (${DEPOSIT}\/${DEPOSIT}\/${DEPOSIT})`,
  'g',
);
/** The form before 2021: "C)06C F)2/2/2", deposits by number and no condition codes. */
const OLD_SNOWTAM_RUNWAY =
  /\bC\) ?(\d{2}[LCR]?) .*?\bF\) ?(\d+)\/(\d+)\/(\d+)/g;
const OLD_DEPOSITS = [
  'CLEAR AND DRY',
  'DAMP',
  'WET',
  'FROST',
  'DRY SNOW',
  'WET SNOW',
  'SLUSH',
  'ICE',
  'COMPACTED SNOW',
  'FROZEN RUTS',
];
/** Distances that hold only for some entries or while one runway end is in use. */
const DEPENDS =
  /\bMAX (TORA|TODA|ASDA|LDA)\b|\bVARY\b|\bWHEN RWY \d+[LCR]? IN (OPR|USE)\b/;
const HAS_DISTANCE = /\b(TORA|TODA|ASDA|LDA):? ?\d{3,5} ?(FT|M)\b/;
const DISTANCE = /\b(TORA|TODA|ASDA|LDA):? ?(\d{3,5}) ?(FT|M)\b/g;
/** A threshold is one end's, so its runway comes from the same words. */
const DISPLACED =
  /\b(?:THR|(?:THR )?RWY (\d{1,2}[LCR]?)(?: THR)?) (?:IS )?DISPLACED (?:BY )?(\d+) ?(FT|M)\b/;
/** One entry of a table by intersection: "TWY C: TORA 3125M". */
const INTERSECTION_AHEAD = /(?=\bTWY [A-Z]{0,2}\d{0,2}: ?(?:TORA|TODA|ASDA)\b)/;
const INTERSECTION =
  /\b(?:FROM (?:INT(?:ERSECTION)? )?(?:WITH )?TWY ([A-Z]{1,2}\d{0,2}|\d{1,2})\b|TWY ([A-Z]{1,2}\d{0,2}|\d{1,2}):)/;
const RUNWAY_AHEAD = /(?=\bRWY \d{1,2}[LCR]?\b(?!\/))/;

export function readSurface(line: string): SurfaceFact[] {
  const match = FICON.exec(line);

  if (match === null) {
    return [];
  }

  const [, place, first, second, third, condition, ...observed] = match;
  const [year, month, day, hour, minute] = observed;

  return [
    {
      kind: NotamFactKind.Surface,
      ...placeIn(place),
      codes: first === undefined ? null : [first, second, third].map(Number),
      condition,
      observedAt:
        year === undefined
          ? null
          : `20${year}-${month}-${day}T${hour}:${minute}:00.000Z`,
    },
  ];
}

/** Coverage and depth stay out of the codes: the condition tells them in words. */
export function readSnowReport(line: string, issuedAt: Date): SurfaceFact[] {
  const older = [...line.matchAll(OLD_SNOWTAM_RUNWAY)].map(
    ([, runway, ...deposits]) => ({
      kind: NotamFactKind.Surface as const,
      facility: ClosureFacility.Runway,
      names: [runway],
      codes: null,
      condition: deposits.map(oldDepositsOf).join('/'),
      observedAt: null,
    }),
  );

  if (older.length > 0) {
    return older;
  }

  return [...line.matchAll(SNOWTAM_RUNWAY)].map(
    ([, month, day, hour, minute, runway, first, second, third, ...rest]) => {
      const [coverage, deposits] = rest;
      /** A report made in December can be issued in January. */
      const year =
        issuedAt.getUTCFullYear() -
        (month === '12' && issuedAt.getUTCMonth() === 0 ? 1 : 0);

      return {
        kind: NotamFactKind.Surface,
        facility: ClosureFacility.Runway,
        names: [runway],
        codes: [first, second, third].map(Number),
        condition: `${deposits} ${coverage} PCT`,
        observedAt: `${year}-${month}-${day}T${hour}:${minute}:00.000Z`,
      };
    },
  );
}

/** Each digit is one deposit, the top one first: "47" is dry snow on ice. */
function oldDepositsOf(digits: string): string {
  return [...digits].map((digit) => OLD_DEPOSITS[Number(digit)]).join(' ON ');
}

/**
 * Distances are for flying by, so a table the rules can't split by runway and
 * intersection is left out whole rather than read halfway.
 */
export function readDistances(line: string): DistancesFact[] {
  if (DEPENDS.test(line)) {
    return [];
  }

  const whole = runwaysIn(line);
  const parts = line
    .split(RUNWAY_AHEAD)
    .filter((part) => HAS_DISTANCE.test(part) || DISPLACED.test(part));
  const facts = parts.flatMap((part) => {
    const named = runwaysIn(part);
    const runways = named.length > 0 ? named : whole;
    const isPair = part.includes('/') || named.length === 0;

    return runways.length > (isPair ? 2 : 1)
      ? [null]
      : part
          .split(INTERSECTION_AHEAD)
          .filter((entry) => HAS_DISTANCE.test(entry) || DISPLACED.test(entry))
          .map((entry) => distancesOf(entry, runways));
  });
  const read = withThresholds(facts.filter((fact) => fact !== null));
  const starts = read.map(({ runways, from }) => `${runways} ${from}`);

  return !facts.includes(null) && new Set(starts).size === starts.length
    ? read
    : [];
}

/** "THR RWY 30 DISPLACED 680M. RWY 30: TORA 1000M" says two things of one runway. */
function withThresholds(facts: DistancesFact[]): DistancesFact[] {
  const isThreshold = ({ tora, toda, asda, lda }: DistancesFact) =>
    [tora, toda, asda, lda].every((distance) => distance === null);
  const tables = facts.filter((fact) => !isThreshold(fact));
  const isFor = (one: DistancesFact, other: DistancesFact) =>
    `${one.runways}` === `${other.runways}` && one.unit === other.unit;

  return [
    ...tables.map((table) => ({
      ...table,
      displacedThreshold:
        table.displacedThreshold ??
        facts.find((fact) => isThreshold(fact) && isFor(fact, table))
          ?.displacedThreshold ??
        null,
    })),
    ...facts.filter(
      (fact) =>
        isThreshold(fact) && !tables.some((table) => isFor(fact, table)),
    ),
  ];
}

function distancesOf(entry: string, runways: string[]): DistancesFact | null {
  const distances = [...entry.matchAll(DISTANCE)];
  const values = new Map(
    distances.map(([, name, value]) => [name, Number(value)]),
  );
  const [, end, displacement, displacedUnit] = DISPLACED.exec(entry) ?? [];
  const ends = end === undefined ? runways : [end.padStart(2, '0')];
  const isOneEnd = displacement === undefined || ends.length === 1;
  const units = new Set(distances.map(([, , , unit]) => unit));
  const [, after, before] = INTERSECTION.exec(entry) ?? [];
  const from = after ?? before ?? null;
  const isUnplaced = from === null && /\bINT(ERSECTIONS?)?\b/.test(entry);

  if (
    runways.length === 0 ||
    values.size !== distances.length ||
    units.size > 1 ||
    isUnplaced ||
    !isOneEnd
  ) {
    return null;
  }

  return {
    kind: NotamFactKind.Distances,
    runways: displacement === undefined ? runways : ends,
    from,
    unit:
      ([...units][0] ?? displacedUnit) === 'FT'
        ? DistanceUnit.Feet
        : DistanceUnit.Metres,
    tora: values.get('TORA') ?? null,
    toda: values.get('TODA') ?? null,
    asda: values.get('ASDA') ?? null,
    lda: values.get('LDA') ?? null,
    displacedThreshold:
      displacement === undefined ? null : Number(displacement),
  };
}

/** A stretch that joins another taxiway renames no whole one, so it is left out. */
export function readRenames(line: string): RenameFact[] {
  return /\b(BTN|BETWEEN)\b/.test(line)
    ? []
    : [...line.matchAll(RENAME)].map(([, facility, from, to]) => ({
        kind: NotamFactKind.Rename,
        facility:
          facility === 'RWY' ? ClosureFacility.Runway : ClosureFacility.Taxiway,
        from,
        to,
      }));
}
