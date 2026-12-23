import {
  NotamClassification,
  NotamFeedStep,
  NotamSource,
  Prisma,
} from '../../client/client';

const dateImported = new Date('2026-08-01T06:00:00.000Z');

const warsaw = '616cbdd7-ccfc-4687-8cf6-1e7236435046';
const frankfurt = 'f35c094a-bec5-4803-be32-bd80a14b441a';
const philadelphia = 'e764251b-bb25-4e8b-8cc7-11b0397b4554';
const boston = 'c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3';

export async function loadNotams(tx: Prisma.TransactionClient): Promise<void> {
  const notams: Prisma.AirportNotamCreateManyInput[] = [
    {
      id: '2f2c3f1e-6f3a-4a2f-9c5d-1e0a5b2c7d01',
      airportId: warsaw,
      notamId: 'A3912/26',
      dateCreated: new Date('2026-07-01T13:53:00.000Z'),
      dateEffective: new Date('2026-07-01T14:00:00.000Z'),
      dateExpire: new Date('2099-12-31T22:00:00.000Z'),
      dateModified: new Date('2026-07-01T13:53:00.000Z'),
      dateImported,
      html: '<b>TWY V</b> <b>CLOSED</b> FOR ACFT CATEGORY F BTN <b>TWY S2</b> AND <b>TWY Y</b>.',
      text: 'TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.',
      raw: 'A3912/26 NOTAMN\n Q) EPWW/QMXLC/IV/BO /A /000/999/5210N02058E005\n A) EPWA B) 2607011400 C) 9912312200\n E) TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.',
      nrc: 'NOTAMN',
      qcode: 'QMXLC',
      qcodeCategory: 'Airport',
      qcodeSubject: 'Taxiway',
      qcodeStatus: 'Closed',
    },
    {
      id: '2f2c3f1e-6f3a-4a2f-9c5d-1e0a5b2c7d02',
      airportId: warsaw,
      notamId: 'A2204/26',
      dateCreated: new Date('2026-06-15T08:10:00.000Z'),
      dateEffective: new Date('2026-06-15T09:00:00.000Z'),
      dateExpire: null,
      dateModified: new Date('2026-06-16T11:20:00.000Z'),
      dateImported,
      html: 'BIRD ACTIVITY IN THE VICINITY OF <b>AD</b>.',
      text: 'BIRD ACTIVITY IN THE VICINITY OF AD.',
      raw: 'A2204/26 NOTAMN\n Q) EPWW/QFAXX/IV/NBO/A /000/999/5210N02058E005\n A) EPWA B) 2606150900 C) PERM\n E) BIRD ACTIVITY IN THE VICINITY OF AD.',
      nrc: 'NOTAMN',
      qcode: 'QFAXX',
      qcodeCategory: 'Airport',
      qcodeSubject: 'Airport',
      qcodeStatus: 'Concentration of birds',
    },
    {
      id: '2f2c3f1e-6f3a-4a2f-9c5d-1e0a5b2c7d03',
      airportId: warsaw,
      notamId: 'A1180/26',
      dateCreated: new Date('2026-05-02T06:00:00.000Z'),
      dateEffective: new Date('2026-05-02T06:30:00.000Z'),
      dateExpire: new Date('2026-05-31T23:59:00.000Z'),
      dateModified: new Date('2026-05-02T06:00:00.000Z'),
      dateImported,
      html: '<b>RWY 11</b> <b>UNSERVICEABLE</b> DUE TO <b>WIP</b>.',
      text: 'RWY 11 UNSERVICEABLE DUE TO WIP.',
      raw: 'A1180/26 NOTAMN\n Q) EPWW/QMRXX/IV/BO /A /000/999/5210N02058E005\n A) EPWA B) 2605020630 C) 2605312359\n E) RWY 11 UNSERVICEABLE DUE TO WIP.',
      nrc: 'NOTAMN',
      qcode: 'QMRXX',
      qcodeCategory: 'Runway',
      qcodeSubject: 'Runway',
      qcodeStatus: 'Unserviceable',
    },
    {
      id: '2f2c3f1e-6f3a-4a2f-9c5d-1e0a5b2c7d04',
      airportId: warsaw,
      notamId: 'A4501/99',
      dateCreated: new Date('2026-07-20T12:00:00.000Z'),
      dateEffective: new Date('2099-01-01T00:00:00.000Z'),
      dateExpire: new Date('2099-06-30T23:59:00.000Z'),
      dateModified: new Date('2026-07-20T12:00:00.000Z'),
      dateImported,
      html: '<b>APRON</b> 3 <b>WORK IN PROGRESS</b>, STANDS 301 THRU 309 NOT AVBL.',
      text: 'APRON 3 WORK IN PROGRESS, STANDS 301 THRU 309 NOT AVBL.',
      raw: 'A4501/99 NOTAMN\n Q) EPWW/QMNLW/IV/BO /A /000/999/5210N02058E005\n A) EPWA B) 9901010000 C) 9906302359\n E) APRON 3 WORK IN PROGRESS, STANDS 301 THRU 309 NOT AVBL.',
      nrc: 'NOTAMN',
      qcode: 'QMNLW',
      qcodeCategory: 'Airport',
      qcodeSubject: 'Apron',
      qcodeStatus: 'Work in progress',
    },
    {
      id: '2f2c3f1e-6f3a-4a2f-9c5d-1e0a5b2c7d05',
      airportId: frankfurt,
      notamId: 'A0777/26',
      dateCreated: new Date('2026-07-05T09:00:00.000Z'),
      dateEffective: new Date('2026-07-05T10:00:00.000Z'),
      dateExpire: new Date('2099-11-30T23:59:00.000Z'),
      dateModified: new Date('2026-07-05T09:00:00.000Z'),
      dateImported,
      html: '<b>ILS</b> <b>RWY 25L</b> <b>UNSERVICEABLE</b>.',
      text: 'ILS RWY 25L UNSERVICEABLE.',
      raw: 'A0777/26 NOTAMN\n Q) EDGG/QICAS/I /NBO/A /000/999/5002N00834E005\n A) EDDF B) 2607051000 C) 9911302359\n E) ILS RWY 25L UNSERVICEABLE.',
      nrc: 'NOTAMN',
      qcode: 'QICAS',
      qcodeCategory: 'Approach Procedures',
      qcodeSubject: 'Instrument landing system',
      qcodeStatus: 'Unserviceable',
    },
    {
      id: '2f2c3f1e-6f3a-4a2f-9c5d-1e0a5b2c7d06',
      airportId: philadelphia,
      notamId: 'A0231/26',
      dateCreated: new Date('2026-07-11T15:00:00.000Z'),
      dateEffective: new Date('2026-07-11T16:00:00.000Z'),
      dateExpire: new Date('2099-10-31T23:59:00.000Z'),
      dateModified: new Date('2026-07-11T15:00:00.000Z'),
      dateImported,
      html: '<b>TWY E</b> <b>CLSD</b> BTN <b>TWY K</b> AND <b>TWY L</b>.',
      text: 'TWY E CLSD BTN TWY K AND TWY L.',
      raw: 'A0231/26 NOTAMN\n Q) KZNY/QMXLC/IV/BO /A /000/999/3952N07514W005\n A) KPHL B) 2607111600 C) 9910312359\n E) TWY E CLSD BTN TWY K AND TWY L.',
      nrc: 'NOTAMN',
      qcode: 'QMXLC',
      qcodeCategory: 'Airport',
      qcodeSubject: 'Taxiway',
      qcodeStatus: 'Closed',
    },
  ];

  await tx.airportNotam.createMany({ data: [...notams, ...bostonNotams()] });

  /** Read just now, or Boston would count as no longer followed. */
  const readAt = new Date();
  await tx.notamFeedProgress.create({
    data: {
      step: NotamFeedStep.changes,
      attemptedAt: readAt,
      completedAt: readAt,
      readUpTo: readAt,
    },
  });
}

/**
 * Boston is the airport followed at the FAA: a runway closed throughout, parts
 * of two taxiways, a taxiway closed at night, one closed to wide wings, one
 * with hours nobody can read, and a closure in words the rules don't know. The
 * runway's NOTAM is filed twice, as the FAA does for US airports.
 */
function bostonNotams(): Prisma.AirportNotamCreateManyInput[] {
  return [
    bostonNotam('A5501/26', 'QMRLC', 'RWY 04L/22R CLSD'),
    {
      ...bostonNotam('12/501', '', 'RWY 04L/22R CLSD'),
      classification: NotamClassification.domestic,
      raw: '!BOS 12/501 BOS RWY 04L/22R CLSD 2607010900-9903312100',
    },
    bostonNotam('A5502/26', 'QMXLC', 'TWY P BTN TWY E AND RWY 22L CLSD'),
    bostonNotam('A5503/26', 'QMXLC', 'TWY D BTN RWY 22L AND TWY C CLSD'),
    {
      ...bostonNotam('A5504/26', 'QMXLC', 'TWY T CLSD'),
      schedule: 'DAILY 2200-0330',
    },
    bostonNotam(
      'A5505/26',
      'QMXLC',
      'TWY M CLSD TO ACFT WINGSPAN MORE THAN 118FT',
    ),
    {
      ...bostonNotam('A5506/26', 'QMXLC', 'TWY Q CLSD'),
      schedule: 'LAST FULL WEEK OF THE MONTH',
      isEndEstimated: true,
    },
    bostonNotam('A5507/26', 'QMXLC', 'LAST SECTION OF NORTH CONNECTOR CLOSED'),
  ];
}

function bostonNotam(
  notamId: string,
  qcode: string,
  text: string,
): Prisma.AirportNotamCreateManyInput {
  return {
    airportId: boston,
    notamId,
    dateCreated: new Date('2026-07-01T08:30:00.000Z'),
    dateEffective: new Date('2026-07-01T09:00:00.000Z'),
    dateExpire: new Date('2099-03-31T21:00:00.000Z'),
    dateModified: new Date('2026-07-01T08:30:00.000Z'),
    dateImported,
    html: '',
    text,
    raw: `${notamId} NOTAMN\nQ) KZBW/${qcode}////000/999/4221N07100W005\nA) KBOS\nB) 2607010900\nC) 9903312100\nE) ${text}`,
    nrc: 'NOTAMN',
    qcode,
    qcodeCategory: qcode === 'QMXLC' ? 'Airport' : 'Runway',
    qcodeSubject: qcode === 'QMXLC' ? 'Taxiway' : 'Runway',
    qcodeStatus: 'Closed',
    source: NotamSource.faa,
    classification: NotamClassification.international,
  };
}
