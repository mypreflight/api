import {
  NotamFactKind,
  ProcedureEffect,
  ProcedureFact,
  ProcedureMinimum,
} from '../notam-fact.model';
import { runwaysIn, unique } from './notam-text.mapper';

/** The FAA's form: "SMF SACRAMENTO INTL, SACRAMENTO, CA. ILS RWY 17R, AMDT 2... text". */
const FAA_FORM = /^(?:(?:IAP|SID|STAR|ODP) )?[^.]*, [A-Z]{2}\. (.*\.\.\..*)$/;
const FAA_NAME = /^[^.:]{3,90}$/;
const PROCEDURE_NAME =
  /\b(?:(?:ILS|LOC|LDA|RNP|RNAV|VOR|NDB|TACAN|GLS|GPS|LPV)(?: ?\/ ?DME| OR LOC| AND LOC| PRM| \(GPS\)| \(RNP\)| [WXYZT])* ?(?:RWY|RUNWAY) ?\d{1,2}[LCR]?)\b/g;
const ROUTES = /\b(?:SID|STAR)S?\b/g;
const MINIMUM =
  /\b((?:S-)?(?:ILS|LOC|LPV|LP|LNAV\/VNAV|LNAV|RNP \d\.\d+|CIRCLING|SIDESTEP|GLS|S-\d+[LCR]?)[^.,;/]*?(?:\/VNAV)?[^.,;/]*?) ?\b(?:DA|MDA) (\d{2,5})\/HA[TA] (\d{2,5})/g;

export function readProcedures(line: string, qcode: string): ProcedureFact[] {
  const form = FAA_FORM.exec(line);

  if (form !== null) {
    const chunks = form[1].split('...').map((chunk) => chunk.trim());
    const count = chunks.findIndex(
      (chunk, index) => index === chunks.length - 1 || !FAA_NAME.test(chunk),
    );
    const names = chunks.slice(0, count);
    const body = chunks.slice(count).join('... ');

    return [
      {
        kind: NotamFactKind.Procedure,
        procedures: names.map((name) => name.replace(/, (AMDT|ORIG).*$/, '')),
        runways: runwaysIn(names.join(' ... ')),
        effect: faaEffectOf(body),
        minima: minimaIn(body),
      },
    ];
  }

  if (!/^QP[^F]/.test(qcode) && !/^(IAPS?|SID|STAR|ODP) /.test(line)) {
    return [];
  }

  const procedures = unique(
    [...line.matchAll(PROCEDURE_NAME), ...line.matchAll(ROUTES)].map(([name]) =>
      name.replace(/S$/, ''),
    ),
  );
  const effect = effectOf(line, qcode);

  return [
    {
      kind: NotamFactKind.Procedure,
      procedures,
      runways: runwaysIn(line),
      /** "LOW VIS TKOF RWY 05 NOT AVBL" takes no whole procedure away. */
      effect:
        procedures.length === 0 && effect === ProcedureEffect.Unavailable
          ? ProcedureEffect.Limited
          : effect,
      minima: [],
    },
  ];
}

function faaEffectOf(body: string): ProcedureEffect {
  if (/\bPROCEDURE NA(\.|,? PER\b|$)/.test(body.trim())) {
    return ProcedureEffect.Unavailable;
  }

  return /\bNA\b|\bNOT AUTHORIZED\b/.test(body)
    ? ProcedureEffect.Limited
    : ProcedureEffect.Changed;
}

function effectOf(line: string, qcode: string): ProcedureEffect {
  const isOut =
    /\bNOT (AVBL|AVAILABLE|AUTH\w*|APPLICABLE)\b|\bSUSPENDED\b|\bWITHDRAWN\b/.test(
      line,
    );

  if (/\bMINIM(A|UMS?)\b[^.]*\bNOT\b|\bEXC(EPT)?\b/.test(line) && isOut) {
    return ProcedureEffect.Limited;
  }

  return isOut || /A[UW]$/.test(qcode)
    ? ProcedureEffect.Unavailable
    : ProcedureEffect.Changed;
}

function minimaIn(body: string): ProcedureMinimum[] {
  return [...body.matchAll(MINIMUM)].map(([, line, altitude, height]) => ({
    line: line.trim(),
    altitudeFt: Number(altitude),
    heightFt: Number(height),
  }));
}
