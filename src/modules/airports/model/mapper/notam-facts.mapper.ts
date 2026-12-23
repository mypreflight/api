import {
  NotamFact,
  NotamFactKind,
  NotamReading,
  NotamText,
  RescueFact,
  WildlifeFact,
  WorksFact,
} from '../notam-fact.model';
import { readNotamClosures } from './notam-closures.mapper';
import {
  readFrequencies,
  readLighting,
  readMarkings,
  readNavaids,
  readServices,
} from './notam-equipment.mapper';
import { readProcedures } from './notam-procedures.mapper';
import {
  readDistances,
  readRenames,
  readSnowReport,
  readSurface,
} from './notam-surface.mapper';
import { readActivities, readObstacles } from './notam-surroundings.mapper';
import { notamLine, placeIn, unique } from './notam-text.mapper';

const PUBLICATION =
  /\bTRIGGER NOTAM\b|\bCHECKLIST\b|^AIRAC\b.*\bNIL$|\bAIP SUP\b.*\bNEW ESTIMATED END\b|\bSUP CNL\b/;
const RESCUE =
  /\b(?:RFFS?|ARFF|FIRE AND RESCUE|RESCUE AND FIRE|FIRE ?FIGHTING)\b.*?\bCAT/;
const RESCUE_CATEGORY =
  /\bCAT(?:EGORY)?(?: (?:UP|DOWN)GRADED| CHANGED| REDUCED| INCREASED)?(?: TO)?(?: CAT)?:? (\d{1,2})\b/g;
/** Not a closure in so many words, but a taxiway too narrow for some wings. */
const TOO_WIDE =
  / (?:FOR )?ACFT WITH (?:A )?WINGSPAN (MORE|GREATER) THAN (?=.*(?:PROHIBITED|NOT (?:ALLOWED|PERMITTED|AUTH|AVBL)))/;

/**
 * Reads every fact a NOTAM states in a form the rules know. It never guesses:
 * a fact in other words is left out, for the pilot to read in the NOTAM itself.
 */
export function readNotamFacts({
  text,
  qcode,
  issuedAt,
}: NotamText): NotamReading {
  const line = notamLine(text);

  if (PUBLICATION.test(line) || /^Q(KKKK|..TT)$/.test(qcode)) {
    /** One that announces a closure is for the pilot to read. */
    const { closures, isUnderstood } = readNotamClosures(line);

    return {
      facts: [{ kind: NotamFactKind.Publication }],
      isUnderstood: isUnderstood && closures.length === 0,
    };
  }

  if (/\bSNOWTAM\b/.test(line)) {
    return { facts: readSnowReport(line, issuedAt), isUnderstood: true };
  }

  const procedures = readProcedures(line, qcode);

  if (procedures.length > 0) {
    return { facts: procedures, isUnderstood: true };
  }

  const { closures, isUnderstood } = readNotamClosures(
    line.replace(TOO_WIDE, ' CLSD TO ACFT WINGSPAN $1 THAN '),
    qcode,
  );

  return {
    facts: [
      ...closures.map((closure) => ({
        kind: NotamFactKind.Closure as const,
        ...closure,
      })),
      ...readOthers(line, qcode),
    ],
    isUnderstood,
  };
}

/** The first subject that fits is what the NOTAM is about. */
function readOthers(line: string, qcode: string): NotamFact[] {
  const surface = readSurface(line);

  if (surface.length > 0) {
    return surface;
  }

  const around = [readObstacles(line, qcode), readActivities(line, qcode)].find(
    (facts) => facts.length > 0,
  );

  if (around !== undefined) {
    return around;
  }

  const equipment =
    [
      readNavaids(line, qcode),
      readMarkings(line),
      readFrequencies(line),
      readServices(line),
      readLighting(line),
    ].find((facts) => facts.length > 0) ?? [];

  const facts = [
    ...readDistances(line),
    ...equipment,
    ...readRescue(line),
    ...readRenames(line),
    ...readWildlife(line, qcode),
    ...readWorks(line, qcode),
  ];

  return facts.length > 0 ? facts : readTerms(line, qcode);
}

function readRescue(line: string): RescueFact[] {
  if (!RESCUE.test(line)) {
    return [];
  }

  const categories = unique(
    [...line.matchAll(RESCUE_CATEGORY)].map(([, value]) => value),
  );
  const now = /\bFROM CAT \d+ TO (?:CAT )?(\d{1,2})\b/.exec(line)?.[1];
  const isOne = categories.length === 1 && !/\bCAT \d+ ?-/.test(line);

  return [
    {
      kind: NotamFactKind.Rescue,
      category: now ? Number(now) : isOne ? Number(categories[0]) : null,
    },
  ];
}

/** Hours and permission, which are about who may use the airport and when. */
function readTerms(line: string, qcode: string): NotamFact[] {
  const hours =
    /\b(?:HOURS OF SERVICE|OPR HR|OPERATIONAL HOURS|OPERATING HOURS):? (.+)$/.exec(
      line,
    );

  if (hours !== null) {
    return [{ kind: NotamFactKind.Hours, hours: line }];
  }

  return /^Q..AP$/.test(qcode) ||
    /\bPPR\b|\bPRIOR PERMISSION\b|\bPARKING\b.*\bNON-?\s?SKED\b|\bPARKING\b.*\bNON-?SCHEDULED\b|\bNON-?SCHEDULED FLIGHTS\b.*\bPARKING\b/.test(
      line,
    )
    ? [{ kind: NotamFactKind.Permission }]
    : [];
}

function readWildlife(line: string, qcode: string): WildlifeFact[] {
  return qcode.endsWith('HX') ||
    /\bBIRDS? (ACT|ACTIVITY|CONCENTRATION|HAZARD|FLOCKS?)\b|\b(CONCENTRATION|FLOCKS?) OF BIRDS\b|\bBLACKBIRD\b|\bWILDLIFE\b/.test(
      line,
    )
    ? [{ kind: NotamFactKind.Wildlife }]
    : [];
}

function readWorks(line: string, qcode: string): WorksFact[] {
  return qcode.endsWith('HW') || /\bWIP\b/.test(line)
    ? [{ kind: NotamFactKind.Works, ...placeIn(line) }]
    : [];
}
