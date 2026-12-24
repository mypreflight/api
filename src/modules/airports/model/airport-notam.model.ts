import { ApiExtraModels, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { Coordinates } from './airport.model';
import { GroundClosure, NOTAM_FACTS, NotamFact } from './notam-fact.model';
import { NotamClassification, NotamKey, NotamSource } from './notam-feed.model';

export type AirportNotamData = {
  notamId: string;
  dateCreated: Date;
  dateEffective: Date;
  dateExpire: Date | null;
  dateModified: Date;
  html: string;
  text: string;
  raw: string;
  nrc: string;
  qcode: string;
  qcodeCategory: string;
  qcodeSubject: string;
  qcodeStatus: string;
};

/** A NOTAM as stored, whichever source it came from. */
export type StoredNotam = AirportNotamData & {
  source: NotamSource;
  classification: NotamClassification | null;
  schedule: string | null;
  isEndEstimated: boolean;
};

export type NotamLabels = {
  category: string;
  subject: string;
  status: string;
};

export type NotamTimes = Pick<
  StoredNotam,
  | 'dateEffective'
  | 'dateExpire'
  | 'isEndEstimated'
  | 'schedule'
  | 'raw'
  | 'text'
>;

export type NotamTwinFacts = Pick<
  StoredNotam,
  'classification' | 'dateEffective' | 'dateExpire' | 'text'
>;

export type AirportPosition = Pick<Coordinates, 'latitude' | 'longitude'>;

export type AirportNotams = {
  icaoCode: string;
  notams: AirportNotamData[];
};

@ApiExtraModels(...NOTAM_FACTS)
export class GetAirportNotamResponse {
  @ApiProperty({
    description: 'NOTAM number as issued by the originating office',
    example: 'A3912/26',
  })
  notamId!: string;

  @ApiProperty({
    description: 'When the NOTAM was issued',
    example: '2026-08-01T13:53:00.000Z',
    type: String,
    format: 'date-time',
  })
  dateCreated!: Date;

  @ApiProperty({
    description: 'When the NOTAM comes into force',
    example: '2026-08-01T14:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  dateEffective!: Date;

  @ApiProperty({
    description:
      'When the NOTAM ceases to be in force, or null when it is published with no stated end',
    example: '2026-08-31T22:00:00.000Z',
    type: String,
    format: 'date-time',
    nullable: true,
  })
  dateExpire!: Date | null;

  @ApiProperty({
    description: 'When the NOTAM was last amended',
    example: '2026-08-01T13:53:00.000Z',
    type: String,
    format: 'date-time',
  })
  dateModified!: Date;

  @ApiProperty({
    description:
      'When the source last confirmed this NOTAM: the import for one from SimBrief, the latest read of changes for one from the FAA',
    example: '2026-08-13T09:12:44.000Z',
    type: String,
    format: 'date-time',
  })
  dateImported!: Date;

  @ApiProperty({
    description:
      'NOTAM body with aeronautical terms highlighted, as markup provided by the source. Sanitise before rendering. Empty for a NOTAM from the FAA, which has none: show `text`.',
    example:
      '<b>TWY V</b> <b>CLOSED</b> FOR ACFT CATEGORY F BTN <b>TWY S2</b> AND <b>TWY Y</b>.',
  })
  html!: string;

  @ApiProperty({
    description: 'NOTAM body as plain text',
    example: 'TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.',
  })
  text!: string;

  @ApiProperty({
    description:
      'Complete NOTAM exactly as issued, including its Q, A, B, C and E lines',
    example:
      'A3912/26 NOTAMN\n Q) EDMM/QMXLC/IV/BO /A /000/999/5125N01214E005\n A) EDDP B) 2608011400 C) 2608312200\n E) TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.',
  })
  raw!: string;

  @ApiProperty({
    description:
      'NOTAM record type: NOTAMN for a new NOTAM, NOTAMR for a replacement, NOTAMC for a cancellation',
    example: 'NOTAMN',
  })
  nrc!: string;

  @ApiProperty({
    description:
      'ICAO Q-code of the NOTAM, empty when it carries none, as many US ones do',
    example: 'QMXLC',
  })
  qcode!: string;

  @ApiProperty({
    description: 'Facility the Q-code applies to',
    example: 'Airport',
  })
  qcodeCategory!: string;

  @ApiProperty({
    description: 'Subject the Q-code reports on',
    example: 'Taxiway',
  })
  qcodeSubject!: string;

  @ApiProperty({
    description: 'Condition the Q-code reports',
    example: 'Closed',
  })
  qcodeStatus!: string;

  @ApiProperty({
    description: 'Where the NOTAM came from',
    enum: NotamSource,
    enumName: 'NotamSource',
  })
  source!: NotamSource;

  @ApiProperty({
    description:
      'How the FAA files the NOTAM; null for one from SimBrief. A US NOTAM filed twice is listed once, as international',
    enum: NotamClassification,
    enumName: 'NotamClassification',
    nullable: true,
  })
  classification!: NotamClassification | null;

  @ApiProperty({
    description:
      'Hours the NOTAM applies within its period, as written; null when it applies throughout',
    example: 'DAILY 2200-0330',
    type: String,
    nullable: true,
  })
  schedule!: string | null;

  @ApiProperty({ description: 'Whether the end is an estimate' })
  isEndEstimated!: boolean;

  @ApiProperty({
    description:
      'What the NOTAM says, read by rules. Only what is stated in a known form is here: an empty list means the text has to be read, not that nothing is affected',
    type: 'array',
    items: {
      oneOf: NOTAM_FACTS.map((fact) => ({ $ref: getSchemaPath(fact) })),
    },
  })
  facts!: NotamFact[];

  @ApiProperty({
    description:
      'False when the NOTAM closes something the rules could not read in full, so its text has to be shown',
  })
  isUnderstood!: boolean;
}

export class AirportClosure extends GroundClosure {
  @ApiProperty({
    description: 'NOTAM that closes it',
    example: 'A5465/26',
  })
  notamId!: string;

  @ApiProperty({
    description: 'Text of that NOTAM, all of it',
    example: 'RWY 04L/22R CLSD',
  })
  text!: string;

  @ApiProperty({
    description:
      'Whether it is closed at the time asked about; null when nobody can tell, because the NOTAM states hours that could not be read or its estimated end has passed without it being cancelled',
    type: Boolean,
    nullable: true,
  })
  isClosed!: boolean | null;

  @ApiProperty({
    description: 'When the closure begins',
    type: String,
    format: 'date-time',
  })
  validFrom!: Date;

  @ApiProperty({
    description: 'When the closure ends, or null when no end is stated',
    type: String,
    format: 'date-time',
    nullable: true,
  })
  validTo!: Date | null;

  @ApiProperty({ description: 'Whether the end is an estimate' })
  isEndEstimated!: boolean;

  @ApiProperty({
    description: 'Hours it is closed within that period, as written',
    example: 'DAILY 2200-0330',
    type: String,
    nullable: true,
  })
  schedule!: string | null;
}

export class GetAirportClosuresResponse {
  @ApiProperty({
    description: 'The moment `isClosed` is about',
    type: String,
    format: 'date-time',
  })
  at!: Date;

  @ApiProperty({
    description:
      "When the airport's NOTAMs were last read from the FAA; null when they are not followed there, so an empty list may only mean nobody has imported any",
    type: String,
    format: 'date-time',
    nullable: true,
  })
  checkedAt!: Date | null;

  @ApiProperty({
    description:
      'Everything a NOTAM in force or to come closes, longest in force first',
    type: AirportClosure,
    isArray: true,
  })
  closures!: AirportClosure[];

  @ApiProperty({
    description:
      'NOTAMs that close something the rules could not read in full, for the pilot to read',
    type: String,
    isArray: true,
    example: ['A5503/26'],
  })
  unreadNotamIds!: string[];
}

export type AirportNotamToStore = StoredNotam & Pick<NotamKey, 'airportId'>;
