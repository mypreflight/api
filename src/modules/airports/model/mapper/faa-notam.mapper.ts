import { FaaNotam } from '../../../../core/provider/oceanic-tracks/type/oceanic-tracks.types';
import { decodeEntities } from '../../../../core/utils/html';
import { NOTAM_CONDITIONS, NOTAM_SUBJECTS } from '../../data/notam-qcode.data';
import {
  AirportNotamToStore,
  NotamLabels,
  StoredNotam,
} from '../airport-notam.model';
import { NotamClassification, NotamSource } from '../notam-feed.model';

/** How a US NOTAM without a Q-code opens, and the Q-code letters that say the same. */
const US_SUBJECTS: [RegExp, string][] = [
  [/^RWY .*\b(ALS|MALSR?|SSALR|ALSF)\b/, 'LA'],
  [/^RWY .*\bPAPI\b/, 'LP'],
  [/^RWY\b/, 'MR'],
  [/^TWY\b/, 'MX'],
  [/^(APRON|RAMP)\b/, 'MN'],
  [/^OBST\b.*\bLGT\b/, 'OL'],
  [/^OBST\b/, 'OB'],
  [/^AIRSPACE UAS\b/, 'WU'],
  [/^AIRSPACE\b/, 'RT'],
  [/^(\S+ )?NAV\b/, 'NA'],
  [/^COM\b/, 'CA'],
  [/^(\S+ )?SID\b/, 'PD'],
  [/^(\S+ )?STAR\b/, 'PA'],
  [/^(\S+ )?IAP\b/, 'PI'],
  [/^(\S+ )?ODP\b/, 'PD'],
  [/^(AD|SVC)\b/, 'FA'],
];
const US_CONDITIONS: [RegExp, string][] = [
  [/\bCLSD\b/, 'LC'],
  [/\bU\/S\b/, 'AS'],
  [/\bWIP\b/, 'HW'],
];
const OTHER = 'XX';

export function toStoredNotam(notam: FaaNotam): StoredNotam {
  const labels = labelsOf(notam);

  return {
    notamId: notam.number,
    dateCreated: new Date(notam.issuedAt),
    dateEffective: new Date(notam.validFrom),
    dateExpire: notam.validTo === null ? null : new Date(notam.validTo),
    dateModified: new Date(notam.updatedAt),
    html: '',
    text: decodeEntities(notam.text),
    raw: decodeEntities(notam.message),
    nrc: notam.type === 'replacement' ? 'NOTAMR' : 'NOTAMN',
    qcode: notam.qcode ?? '',
    qcodeCategory: labels.category,
    qcodeSubject: labels.subject,
    qcodeStatus: labels.status,
    source: NotamSource.Faa,
    classification: notam.classification as NotamClassification,
    schedule: notam.schedule,
    isEndEstimated: notam.isEndEstimated,
  };
}

function labelsOf({ qcode, text }: FaaNotam): NotamLabels {
  const [subject, condition] =
    qcode === null
      ? [lettersFor(US_SUBJECTS, text), lettersFor(US_CONDITIONS, text)]
      : [qcode.slice(1, 3), qcode.slice(3, 5)];

  return {
    ...(NOTAM_SUBJECTS[subject] ?? NOTAM_SUBJECTS[OTHER]),
    status: NOTAM_CONDITIONS[condition] ?? NOTAM_CONDITIONS[OTHER],
  };
}

function lettersFor(words: [RegExp, string][], text: string): string {
  return words.find(([word]) => word.test(text))?.[1] ?? OTHER;
}

/** Those at the airports we hold, by ICAO code. */
export function toAirportNotams(
  notams: FaaNotam[],
  airportIds: Map<string, string>,
): AirportNotamToStore[] {
  return notams.flatMap((notam) => {
    const airportId = airportIds.get(notam.location);

    return airportId === undefined
      ? []
      : [{ airportId, ...toStoredNotam(notam) }];
  });
}
