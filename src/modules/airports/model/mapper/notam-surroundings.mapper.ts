import {
  ActivityFact,
  ActivityType,
  NotamFactKind,
  ObstacleFact,
} from '../notam-fact.model';
import { positionsIn } from './notam-text.mapper';

const OBSTACLES =
  /\b(CRANES?|BLDG|SILO|WIND TURBINES?|WINDMILLS?|TOWER(?! RWY)|STACK|CHIMNEY|MAST|POLE|ANTENNA|BUILDINGS?|BRIDGE|RIG|TREES?|EQPT|OBST(?:ACLES?)?)\b/;
const ACTIVITIES: [RegExp, ActivityType][] = [
  [/\bUAS\b|\bUAV\b|\bDRONES?\b|\bUNMANNED\b/, ActivityType.Drones],
  [/\bFIREWORKS?\b|\bPYROTECHNIC/, ActivityType.Fireworks],
  [/\bLASER/, ActivityType.Laser],
  [/\bSEARCHLIGHT|\bLIGHT ?SHOW\b|\bLIGHT EMISSION\b/, ActivityType.Lights],
  [/\bBALLOONS?\b/, ActivityType.Balloons],
  [/\bBLASTING\b|\bEXPLOSI/, ActivityType.Blasting],
  [/\bAIRDROP\b|\bPARACHUT|\bPJE\b|\bPAJA\b/, ActivityType.Parachutes],
  [/\bAEROBATICS?\b/, ActivityType.Aerobatics],
  [/\bGLIDERS?\b|\bGLIDING\b/, ActivityType.Gliders],
  [/\bFLTCK\b|\bFLIGHT CHECK\b/, ActivityType.FlightCheck],
  [
    /\b(RESTRICTED|DANGER|PROHIBITED|SEGREGATED|RESERVED) AREA\b|\bTRA\b|\bTSA\b/,
    ActivityType.RestrictedArea,
  ],
];
const METRES_PER_NM = 1852;
const FEET_PER_METRE = 3.28084;

export function readObstacles(line: string, qcode: string): ObstacleFact[] {
  const obstacle =
    OBSTACLES.exec(line.replace(/^OBST /, ''))?.[1] ??
    (/^QOB/.test(qcode) ? 'OBSTACLE' : undefined);
  const positions = positionsIn(line);

  if (obstacle === undefined || positions.length === 0) {
    return [];
  }

  /** The FAA's own order: "844FT (499FT AGL)". */
  const paired = /\b(\d+(?:\.\d+)?)FT \( ?(\d+(?:\.\d+)?)FT AGL\)/.exec(line);

  return [
    {
      kind: NotamFactKind.Obstacle,
      obstacle: obstacle.replace(/^OBST.*/, 'OBSTACLE').replace(/S$/, ''),
      positions,
      elevationFt: paired
        ? Math.round(Number(paired[1]))
        : highest(line, [
            /(\d+(?:\.\d+)?) ?(FT|M)?,? ?A?MSL\b/g,
            /\bELEV(?:ATION)? ?:? ?(?:AMSL )?(\d+(?:\.\d+)?) ?(FT|M)?\b/g,
          ]),
      heightFt: paired
        ? Math.round(Number(paired[2]))
        : highest(line, [
            /(\d+(?:\.\d+)?) ?(FT|M)?,? ?AGL\b/g,
            /\b(?:HGT|HEIGHT) ?:? ?(?:AGL )?(\d+(?:\.\d+)?) ?(FT|M)\b(?! ?A?MSL)/g,
          ]),
      isUnlit:
        /\bUNLIT\b|\bNOT (LGTD|LIT|LIGHTED)\b|\b(LGTS?|LIGHTS?)\b.*(U\/S|UNSERVICEABLE)/.test(
          line,
        ),
    },
  ];
}

/** One the NOTAM places by a radio beacon keeps no position. */
export function readActivities(line: string, qcode: string): ActivityFact[] {
  /** An area closed to drones is a restricted area, not drones flying. */
  const activity =
    /^QR/.test(qcode) || /\b(RESTRICTED|PROHIBITED) AREA\b/.test(line)
      ? ActivityType.RestrictedArea
      : ACTIVITIES.find(([words]) => words.test(line))?.[1];
  const positions = positionsIn(line);

  const isAirspace = /^AIRSPACE\b/.test(line) || /^Q[RW]/.test(qcode);

  return activity === undefined || (positions.length === 0 && !isAirspace)
    ? []
    : [
        {
          kind: NotamFactKind.Activity,
          activity,
          positions,
          radiusNm: radiusIn(line),
          upperFt: highest(line, [
            /(\d+(?:\.\d+)?) ?(FT|M)?,? ?(?:AGL|A?MSL)\b/g,
          ]),
        },
      ];
}

function radiusIn(line: string): number | null {
  const match =
    /(\d*\.?\d+) ?(NM|KM|M) RADIUS\b/.exec(line) ??
    /\b(?:RADIUS|RANGE)(?: OF)? (\d*\.?\d+) ?(NM|KM|M)\b/.exec(line);

  if (match === null) {
    return null;
  }

  const value = Number(match[1]);
  const metres = match[2] === 'KM' ? value * 1000 : value;

  return match[2] === 'NM'
    ? value
    : Number((metres / METRES_PER_NM).toFixed(2));
}

function highest(line: string, patterns: RegExp[]): number | null {
  const values = patterns.flatMap((pattern) =>
    [...line.matchAll(pattern)].map(([, value, unit]) =>
      Math.round(Number(value) * (unit === 'M' ? FEET_PER_METRE : 1)),
    ),
  );

  return values.length === 0 ? null : Math.max(...values);
}
