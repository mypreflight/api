import { ClosureFacility } from '../closure.model';
import { NotamPlace, NotamPosition, OutageStatus } from '../notam-fact.model';

const STATUSES: [RegExp, OutageStatus][] = [
  /** "U/S IF VIS GREATER THAN 1500M": out of service only then. */
  [
    /\b(U\/S|UNSERVICEABLE|NOT AVBL|NOT AVAILABLE|UNUSABLE) (IF|WHEN|BEYOND|BLW|BELOW|ABV|ABOVE|EXC|EXCEPT)\b/,
    OutageStatus.Limited,
  ],
  [/\bON TEST\b|\bUNDER TEST\b/, OutageStatus.OnTest],
  [/\bWITHDRAWN\b|\bDECOMMISSIONED\b/, OutageStatus.Withdrawn],
  [
    /\bU\/S\b|\bUNSERVICEABLE\b|\bOUT OF SERVICE\b|\bOTS\b|\bINOP(ERATIVE)?\b|\bNOT (AVBL|AVAILABLE|IN OPR|OPR|OPERATING)\b|\bUNAVAILABLE\b|\bSUSPENDED\b/,
    OutageStatus.Unserviceable,
  ],
  [
    /\bDOWNGRADED\b|\bLIMIT(ED|ATIONS?)\b|\bUNUSABLE\b|\bRESTRICTED\b|\bREDUCED\b|\bNOT (STD|MNT|AUTH|LGTD)\b|\bNON-?STD\b|\bOBSC\b|\bUNLIT\b|\bFADED\b|\bMISSING\b|\bREMOVED\b|\bUNMON(ITORED)?\b/,
    OutageStatus.Limited,
  ],
];

const PLACES: [RegExp, ClosureFacility][] = [
  [
    /\b(?:TWYS?|TXLS?|TAXIWAYS?|TAXILANES?) (?:LINKS? )?((?:[A-Z]{1,3}-?\d{1,2}[A-Z]?|[A-Z]{1,2})\b(?:(?:, ?| AND )(?:TWY )?(?:[A-Z]{1,3}-?\d{1,2}[A-Z]?|[A-Z]{1,2})\b)*)/g,
    ClosureFacility.Taxiway,
  ],
  [
    /\b(?:STANDS?|PRKG PSN)(?: NR\.?)? ([A-Z]{0,2}\d{1,3}[A-Z]?\b(?:(?:, ?| AND )[A-Z]{0,2}\d{1,3}[A-Z]?\b)*)/g,
    ClosureFacility.Stand,
  ],
  [/\b(?:APRON|APN|RAMP)\b/g, ClosureFacility.Apron],
];
const ALL_TAXIWAYS = /\b(TWYS?|TXLS?) ALL\b|\bALL (TWYS|TAXIWAYS)\b/;
/** Where on the place it is, which names other places: "BTN TWY A2 AND TWY A4". */
export const STRETCH =
  / (?:BTN|BETWEEN) .*? AND (?:(?:TWY|TXL|RWY|APCH|DEP|END|INT) )*[A-Z0-9/-]+/g;
const WHEREABOUTS =
  / (?:AT|FOR|FM|FROM|ABM|ABEAM|NEAR|DUE|ADJ|INT|(?:NORTH|SOUTH|EAST|WEST) OF)\b.*$/;
const NOT_A_NAME = new Set(['CL', 'ID', 'IN', 'ON', 'AT', 'OF', 'TO', 'BY']);

const DMS =
  /\b(\d{2})(\d{2})(\d{2}(?:\.\d+)?)?\s?([NS])\s*\/?\s*(\d{3})(\d{2})(\d{2}(?:\.\d+)?)?\s?([EW])\b/g;
const SPACED_DMS =
  /\b([NS])(\d{2}) (\d{2}) (\d{2}(?:\.\d+)?) ([EW])(\d{2,3}) (\d{2}) (\d{2}(?:\.\d+)?)/g;

/** One line of capitals, without markup or the period the FAA repeats at the end. */
export function notamLine(text: string): string {
  return text
    .toUpperCase()
    .replace(/<\/?\w+>/g, ' ')
    .replace(/&(APOS|QUOT|#39);|['"`]/g, '')
    .replace(/\b(RWYS?|TWYS?)(?=\d)/g, '$1 ')
    .replace(/\s+/g, ' ')
    .replace(/\bTHR (?=\d{2}[LCR]?\b)/g, 'THR RWY ')
    .replace(/(\d),(?=\d{1,2}[NSEWM](?![A-Z]))/g, '$1.')
    .replace(/ \d{10}-(\d{10}(EST)?|PERM)$/, '')
    .trim();
}

export function outageStatusOf(line: string): OutageStatus | null {
  return STATUSES.find(([words]) => words.test(line))?.[1] ?? null;
}

/** The status of the sentence that names the subject, not of another one. */
export function statusBeside(
  line: string,
  subject: RegExp,
): OutageStatus | null {
  for (const sentence of line.split(/(?<!\bNR)\. |; ?/)) {
    const status = subject.test(sentence) ? outageStatusOf(sentence) : null;

    if (status !== null) {
      return status;
    }
  }

  return null;
}

export function runwaysIn(line: string): string[] {
  const lists = line.matchAll(
    /\b(?:RWYS?|RUNWAYS?) (\d{1,2}[LCR]?\b(?:(?: ?\/ ?|, ?| AND )(?:RWY )?\d{1,2}[LCR]?\b(?![.\d]))*)/g,
  );

  return unique(
    [...lists].flatMap(([, list]) =>
      list
        .split(/ ?\/ ?|, ?| AND /)
        .map((name) => name.replace('RWY ', ''))
        .filter((name) => Number.parseInt(name, 10) <= 36)
        .map((name) => name.padStart(/[LCR]$/.test(name) ? 3 : 2, '0')),
    ),
  );
}

/** The runway comes first: "TWY A LEAD OFF LGT FOR RWY 09" is about the taxiway. */
export function placeIn(line: string): NotamPlace {
  const whole = line.replace(STRETCH, '');
  const own = placeOf(whole.replace(WHEREABOUTS, ''));

  return own.facility === ClosureFacility.Airport ? placeOf(whole) : own;
}

function placeOf(line: string): NotamPlace {
  if (ALL_TAXIWAYS.test(line)) {
    return { facility: ClosureFacility.Taxiway, names: [] };
  }

  const runways = runwaysIn(line);

  if (runways.length > 0 && !/^(APRON )?(TWY|TXL|TAXIWAY)/.test(line)) {
    return { facility: ClosureFacility.Runway, names: runways };
  }

  for (const [pattern, facility] of PLACES) {
    const lists = [...line.matchAll(pattern)];
    const names = unique(
      lists.flatMap(([, list = '']) =>
        list
          .split(/, ?| AND /)
          .map((name) => name.replace(/^TWY /, ''))
          .filter((name) => name !== '' && !NOT_A_NAME.has(name)),
      ),
    );

    if (names.length > 0 || (lists.length > 0 && facility === 'apron')) {
      return { facility, names };
    }
  }

  return { facility: ClosureFacility.Airport, names: [] };
}

export function positionsIn(line: string): NotamPosition[] {
  const packed = [...line.matchAll(DMS)].map(
    ([, latD, latM, latS, latSide, lonD, lonM, lonS, lonSide]) => ({
      latitude: degrees(latD, latM, latS, latSide),
      longitude: degrees(lonD, lonM, lonS, lonSide),
    }),
  );
  const spaced = [...line.matchAll(SPACED_DMS)].map(
    ([, latSide, latD, latM, latS, lonSide, lonD, lonM, lonS]) => ({
      latitude: degrees(latD, latM, latS, latSide),
      longitude: degrees(lonD, lonM, lonS, lonSide),
    }),
  );

  return [...packed, ...spaced].filter(
    ({ latitude, longitude }) =>
      Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180,
  );
}

export function unique(values: string[]): string[] {
  return [...new Set(values)];
}

function degrees(
  whole: string,
  minutes: string,
  seconds: string | undefined,
  side: string,
): number {
  const value =
    Number(whole) + Number(minutes) / 60 + Number(seconds ?? 0) / 3600;

  return Number(((side === 'S' || side === 'W' ? -1 : 1) * value).toFixed(5));
}
