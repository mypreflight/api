import { FaaNotam } from '../../../../core/provider/oceanic-tracks/type/oceanic-tracks.types';
import { toStoredNotam } from './faa-notam.mapper';

function notam(overrides: Partial<FaaNotam> = {}): FaaNotam {
  return {
    location: 'KBOS',
    number: '12/406',
    classification: 'domestic',
    type: 'new',
    qcode: null,
    issuedAt: '2026-12-22T15:13:00.000Z',
    updatedAt: '2026-12-22T15:14:00.000Z',
    validFrom: '2026-12-22T15:13:00.000Z',
    validTo: null,
    isEndEstimated: false,
    schedule: null,
    text: 'RWY 15L/33R CLSD',
    message: '!BOS 12/406 BOS RWY 15L/33R CLSD 2612221513-PERM',
    ...overrides,
  };
}

describe('toStoredNotam', () => {
  it('stores a NOTAM from the FAA', () => {
    expect(toStoredNotam(notam({ qcode: 'QMRLC' }))).toEqual({
      notamId: '12/406',
      dateCreated: new Date('2026-12-22T15:13:00.000Z'),
      dateEffective: new Date('2026-12-22T15:13:00.000Z'),
      dateExpire: null,
      dateModified: new Date('2026-12-22T15:14:00.000Z'),
      html: '',
      text: 'RWY 15L/33R CLSD',
      raw: '!BOS 12/406 BOS RWY 15L/33R CLSD 2612221513-PERM',
      nrc: 'NOTAMN',
      qcode: 'QMRLC',
      qcodeCategory: 'Runway',
      qcodeSubject: 'Runway',
      qcodeStatus: 'Closed',
      source: 'faa',
      classification: 'domestic',
      schedule: null,
      isEndEstimated: false,
    });
  });

  it('stores the quotes and signs the FAA escapes as they are read', () => {
    expect(
      toStoredNotam(
        notam({
          text: 'TWY &apos;C2&apos; CLSD TO ACFT WINGSPAN &gt; 36M',
          message: 'E) TWY &apos;C2&apos; CLSD TO ACFT WINGSPAN &gt; 36M',
        }),
      ),
    ).toEqual(
      expect.objectContaining({
        text: "TWY 'C2' CLSD TO ACFT WINGSPAN > 36M",
        raw: "E) TWY 'C2' CLSD TO ACFT WINGSPAN > 36M",
      }),
    );
  });

  it.each([
    ['RWY 15L/33R CLSD', 'Runway', 'Closed'],
    ['TWY A BTN TWY K AND TWY N WIP', 'Taxiway', 'Work in progress'],
    [
      'BOS NAV ILS RWY 33L CAT III U/S',
      'All radio navigation facilities',
      'Unserviceable',
    ],
    ['OBST TOWER LGT (ASR 1031648) U/S', 'Obstacle lights', 'Unserviceable'],
    ['LOGAN FOUR DEPARTURE', 'Other', 'Other'],
  ])(
    'labels "%s", which has no Q-code, by its words',
    (text, subject, status) => {
      expect(toStoredNotam(notam({ text }))).toEqual(
        expect.objectContaining({
          qcode: '',
          qcodeSubject: subject,
          qcodeStatus: status,
        }),
      );
    },
  );

  it('labels a Q-code it does not know as other', () => {
    expect(toStoredNotam(notam({ qcode: 'QZZZZ' }))).toEqual(
      expect.objectContaining({ qcodeSubject: 'Other', qcodeStatus: 'Other' }),
    );
  });
});
