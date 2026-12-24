import {
  AirportService,
  FrequencyFact,
  LightingFact,
  LightSystem,
  MarkingFact,
  MarkingType,
  NavaidFact,
  NavaidSystem,
  NotamFactKind,
  OutageStatus,
  ServiceFact,
} from '../notam-fact.model';
import {
  outageStatusOf,
  placeIn,
  runwaysIn,
  statusBeside,
  unique,
} from './notam-text.mapper';

const ILS_PARTS: [RegExp, NavaidSystem][] = [
  [/^(?:\w+ )?(?:IM|INNER MARKER)\b/, NavaidSystem.InnerMarker],
  [/^(?:\w+ )?(?:MM|MIDDLE MARKER)\b/, NavaidSystem.MiddleMarker],
  [/^(?:\w+ )?(?:OM|LOM|OUTER MARKER)\b/, NavaidSystem.OuterMarker],
  [/^LOC(?:\/GP)?\b/, NavaidSystem.Localizer],
  [/^(?:GP|GS|GLIDE)\b/, NavaidSystem.GlidePath],
  [/^DME\b/, NavaidSystem.IlsDme],
];
const QCODE_NAVAIDS: Record<string, NavaidSystem> = {
  IC: NavaidSystem.Ils,
  ID: NavaidSystem.IlsDme,
  IG: NavaidSystem.GlidePath,
  II: NavaidSystem.InnerMarker,
  IL: NavaidSystem.Localizer,
  IM: NavaidSystem.MiddleMarker,
  IN: NavaidSystem.Localizer,
  IO: NavaidSystem.OuterMarker,
  IS: NavaidSystem.Ils,
  IT: NavaidSystem.Ils,
  IU: NavaidSystem.Ils,
  NB: NavaidSystem.Ndb,
  ND: NavaidSystem.Dme,
  NM: NavaidSystem.VorDme,
  NN: NavaidSystem.Tacan,
  NT: NavaidSystem.Tacan,
  NV: NavaidSystem.Vor,
};
const RADIO_BEACONS: [RegExp, NavaidSystem][] = [
  [/\bD?VOR\/DME\b/, NavaidSystem.VorDme],
  [/\b(TACAN|VORTAC)\b/, NavaidSystem.Tacan],
  [/\bD?VOR\b/, NavaidSystem.Vor],
  [/\bL?NDB\b/, NavaidSystem.Ndb],
  [/\bDME\b/, NavaidSystem.Dme],
  [/\bGBAS\b/, NavaidSystem.Gbas],
];
const IDENT =
  /\b(?:D?VOR(?:\/DME| AND DME)?|VORTAC|TACAN|L?NDB|DME)(?: [A-Z]+\/)? ?\(?([A-Z]{2,3})\)?(?= \d|\)| CH|\/| U\/S| NOT| OUT| UNS|$)/;
const NOT_AN_IDENT = new Set(['AZM', 'CH', 'RWY', 'AND', 'NOT', 'OUT', 'U']);

const LIGHTS: [RegExp, LightSystem][] = [
  [/\bPAPI\b|\bVASIS?\b|\bAPAPI\b/, LightSystem.Papi],
  [/\bLAND AND HOLD SHORT\b|\bLAHSO\b/, LightSystem.HoldShort],
  [
    /\bRWY END ID\b|\bREIL\b|\bTHR IDENTIFICATION\b|\bRTIL\b/,
    LightSystem.EndIdentifier,
  ],
  [
    /\bALS\b|\bMALS\w*|\bALSF\b|\bRAI LGT|\bRAIL\b|\bRLLS\b|\bAPP?(?:ROA)?CH (?:LGT|LIGHT)|\bSEQUENCED? FL/,
    LightSystem.Approach,
  ],
  [/\bGUARD (?:LGT|LIGHT)|\bRGL\b/, LightSystem.Guard],
  [/\bSTOP ?BAR/, LightSystem.StopBar],
  [/\bLEAD[- ](?:OFF|ON|IN)\b.*(?:LGT|LIGHT)/, LightSystem.LeadOff],
  [
    /\bRCLL\b|\bTCLL\b|\b(?:CL|RCL|CENT(?:RE|ER) ?LINE) (?:LGT|LIGHT)/,
    LightSystem.CentreLine,
  ],
  [/\bRTZL\b|\bTDZL?\b.*(?:LGT|LIGHT)|\bTDZL\b/, LightSystem.TouchdownZone],
  [/\bRTHL\b|\bTHR(?:ESHOLD)? (?:LGT|LIGHT)/, LightSystem.Threshold],
  [/\bREDL\b|\bEDGE (?:LGT|LIGHT)/, LightSystem.Edge],
  [/\bRENL\b|\bRWY END (?:LGT|LIGHT)/, LightSystem.RunwayEnd],
  [/\bABN\b|\b(?:AERODROME|AD|AIRPORT) BEACON\b/, LightSystem.Beacon],
  [/\b(?:LGTS?|LIGHTS?|LIGHTING)\b/, LightSystem.Other],
];

/** The status has to follow the sign itself, in the same clause. */
const MARKING = /(?<!\bCALL )\b(?:MARKINGS?|SIGNS?|PANELS?)\b([^.,:]{1,70})/g;

const SERVICES: [RegExp, AirportService][] = [
  [/\bRVR[TMR]?\b(?! IS)(?! LESS)/, AirportService.Rvr],
  [/\bRADAR\b|\bTAR\/SSR\b|\bSSR\b|\bASR\d*\b/, AirportService.Radar],
  [/\bCPDLC\b|\bDCL\b|\bDATA ?LINK\b/, AirportService.Datalink],
  [/\bATIS\b/, AirportService.Atis],
  [
    /\b(?:WINDCONE|WDI)\b(?!.*\b(?:LGT|LIGHT))|\bANEMOMETER\b|\bLLWAS\b/,
    AirportService.Wind,
  ],
  [
    /\bTAF\b|\bMETAR\b|\bSIGMET\b|\bA[WS]OS\b|\bWS DETECTION\b/,
    AirportService.Weather,
  ],
  [/\bA?-?VDGS\b|\bDOCKING\b/, AirportService.StandGuidance],
  [/\bDE-?ICING\b/, AirportService.Deicing],
  [/\bFUEL(?:LING)?\b/, AirportService.Fuel],
  [/\bBAK-\d+|\bARST\b|\bARRESTING\b/, AirportService.ArrestingGear],
];

const VHF = /\b([1-3]\d\d\.\d{1,3})(?: ?MHZ)?\b/g;

const FREQUENCY = /\b[1-3]\d\d\.\d{1,3}(?!\d)/;
const REPLACEMENT =
  /\b(?:USE|ALTN|ALTERNATIVE|CTC|CHANGED TO)\b\D{0,60}([1-3]\d\d\.\d{1,3})(?!\d)/;

const QCODE_STATUSES: Record<string, OutageStatus> = {
  AS: OutageStatus.Unserviceable,
  AU: OutageStatus.Unserviceable,
  AW: OutageStatus.Withdrawn,
  CG: OutageStatus.Limited,
  CT: OutageStatus.OnTest,
  LT: OutageStatus.Limited,
};
const NAVAID =
  /\b(ILS|LOC|GP|IM|MM|OM|LOM|D?VOR|VORTAC|DME|L?NDB|TACAN|GBAS)\b/;

export function readNavaids(line: string, qcode: string): NavaidFact[] {
  const status =
    statusBeside(line, NAVAID) ?? QCODE_STATUSES[qcode.slice(3)] ?? null;
  const ils =
    /^(?:NAV )?(?:[\w/]+ ){0,2}?(?:ILS(?:\/DME)?|LOC(?: TYPE DIRECTIONAL AID)?)(?: [XYZ])? RWY \d{1,2}[LCR]? ?(.*)$/.exec(
      line,
    );
  const subject = QCODE_NAVAIDS[qcode.slice(1, 3)];

  if (status === null) {
    return [];
  }

  if (ils !== null) {
    const part = ILS_PARTS.find(([words]) => words.test(ils[1]))?.[1];

    return [navaid(part ?? NavaidSystem.Ils, null, line, status)];
  }

  const beacon = /^(NAV|NAVAID|TACAN|VORTAC|D?VOR|NDB|DME|GBAS)\b/.test(line)
    ? RADIO_BEACONS.find(([words]) => words.test(line))?.[1]
    : undefined;
  const system = subject ?? beacon;

  if (system === undefined) {
    return [];
  }

  const ident = IDENT.exec(line)?.[1];

  return [
    navaid(
      system,
      ident && !NOT_AN_IDENT.has(ident) ? ident : null,
      line,
      status,
    ),
  ];
}

/** Signs before lights: "HLDG PSN SIGN LGT U/S" is a dark sign. */
export function readMarkings(line: string): MarkingFact[] {
  const isOut = [...line.matchAll(MARKING)].some(
    ([, after]) => outageStatusOf(after) !== null,
  );

  if (!isOut) {
    return [];
  }

  return [
    {
      kind: NotamFactKind.Marking,
      ...placeIn(line),
      type: /\b(SIGNS?|PANELS?)\b/.test(line)
        ? MarkingType.Sign
        : MarkingType.Marking,
    },
  ];
}

export function readLighting(line: string): LightingFact[] {
  const [words, light] = LIGHTS.find(([words]) => words.test(line)) ?? [];
  const status = words ? statusBeside(line, words) : null;

  return status === null || light === undefined
    ? []
    : [{ kind: NotamFactKind.Lighting, ...placeIn(line), light, status }];
}

export function readServices(line: string): ServiceFact[] {
  const [words, service] = SERVICES.find(([words]) => words.test(line)) ?? [];
  const status = words ? statusBeside(line, words) : null;

  return status === null || service === undefined
    ? []
    : [
        {
          kind: NotamFactKind.Service,
          service,
          runways: runwaysIn(line),
          status,
        },
      ];
}

export function readFrequencies(line: string): FrequencyFact[] {
  const isAbout =
    /\b(FREQ|MHZ|COM|CH|CHANNEL|REMOTE TRANS\/REC)\b/.test(line) &&
    (statusBeside(line, FREQUENCY) !== null || /\bCHANGED TO\b/.test(line));
  const replacement = REPLACEMENT.exec(line)?.[1] ?? null;
  const frequencies = unique(
    [...line.matchAll(VHF)].map((match) => match[1]),
  ).filter((frequency) => frequency !== replacement);

  return !isAbout || (frequencies.length === 0 && replacement === null)
    ? []
    : [{ kind: NotamFactKind.Frequency, frequencies, replacement }];
}

function navaid(
  system: NavaidSystem,
  ident: string | null,
  line: string,
  status: OutageStatus,
): NavaidFact {
  return {
    kind: NotamFactKind.Navaid,
    system,
    ident,
    runways: runwaysIn(line),
    status,
  };
}
