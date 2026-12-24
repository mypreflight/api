import { NotamFact } from '../notam-fact.model';
import { readNotamFacts } from './notam-facts.mapper';

function read(text: string, qcode = ''): NotamFact[] {
  return readNotamFacts({
    text,
    qcode,
    issuedAt: new Date('2026-12-23T12:00:00.000Z'),
  }).facts;
}

describe('readNotamFacts', () => {
  it.each<[string, string, object]>([
    [
      'ILS RWY 12L IM U/S',
      'QIIAS',
      {
        kind: 'navaid',
        system: 'inner_marker',
        ident: null,
        runways: ['12L'],
        status: 'unserviceable',
      },
    ],
    [
      'ILS AND DME WAS RWY 11 OPERATING ON TEST DUE TO MAINT. DO NOT USE.',
      'QICCT',
      {
        kind: 'navaid',
        system: 'ils',
        ident: null,
        runways: ['11'],
        status: 'on_test',
      },
    ],
    [
      'DVOR/DME OKC 113.45MHZ/CH81Y UNSERVICEABLE DUE TO MAINT.',
      'QNMAS',
      {
        kind: 'navaid',
        system: 'vor_dme',
        ident: 'OKC',
        runways: [],
        status: 'unserviceable',
      },
    ],
    [
      'RWY 29 PAPI U/S',
      'QLPAS',
      {
        kind: 'lighting',
        facility: 'runway',
        names: ['29'],
        light: 'papi',
        status: 'unserviceable',
      },
    ],
    [
      'CL LIGHTS TWY A4E U/S. MARSHALLER GUIDANCE REQUIRED IF RVR IS LESS THAN 350M.',
      'QLXAS',
      {
        kind: 'lighting',
        facility: 'taxiway',
        names: ['A4E'],
        light: 'centre_line',
        status: 'unserviceable',
      },
    ],
    [
      'RWY 04L HLDG PSN SIGN AT RWY 15R/33L RIGHT SIDE LGT U/S',
      'QMMXX',
      { kind: 'marking', facility: 'runway', names: ['04L'], type: 'sign' },
    ],
    [
      'RWY 05 RVRM U/S',
      'QFTAS',
      {
        kind: 'service',
        service: 'rvr',
        runways: ['05'],
        status: 'unserviceable',
      },
    ],
    [
      'HEATHROW DIRECTOR CH 134.980 U/S, USE ALTN FREQ 127.525MHZ',
      'QCACF',
      {
        kind: 'frequency',
        frequencies: ['134.980'],
        replacement: '127.525',
      },
    ],
    [
      'RWY 31 FICON 5/5/5 10 PCT COMPACTED SN AND 90 PCT 1/8IN DRY SN OBS AT 2612231729.',
      'QMRXX',
      {
        kind: 'surface',
        facility: 'runway',
        names: ['31'],
        codes: [5, 5, 5],
        condition: '10 PCT COMPACTED SN AND 90 PCT 1/8IN DRY SN',
        observedAt: '2026-12-23T17:29:00.000Z',
      },
    ],
    [
      'SWES1769 EETN 12231204\r\n(SNOWTAM 1769\r\nEETN\r\n12231204 08 5/5/5 100/100/100 NR/NR/NR WET/WET/WET\r\n)',
      '',
      {
        kind: 'surface',
        facility: 'runway',
        names: ['08'],
        codes: [5, 5, 5],
        condition: 'WET/WET/WET 100/100/100 PCT',
        observedAt: '2026-12-23T12:04:00.000Z',
      },
    ],
    [
      'RWY 36 THR DISPLACED 164FT. DECLARED DIST: TORA 6060FT TODA 6061FT ASDA 6062FT LDA 6063FT. 2612141500-2701152359',
      '',
      {
        kind: 'distances',
        runways: ['36'],
        from: null,
        unit: 'ft',
        tora: 6060,
        toda: 6061,
        asda: 6062,
        lda: 6063,
        displacedThreshold: 164,
      },
    ],
    [
      'PVD RHODE ISLAND TF GREEN INTL, PROVIDENCE, RI. RNAV (GPS) Y RWY 23L, AMDT 5... LPV DA 1046/HAT 256 ALL CATS. LNAV MDA 1240/HAT 450.',
      'QPIXX',
      {
        kind: 'procedure',
        procedures: ['RNAV (GPS) Y RWY 23L'],
        runways: ['23L'],
        effect: 'changed',
        minima: [
          { line: 'LPV', altitudeFt: 1046, heightFt: 256 },
          { line: 'LNAV', altitudeFt: 1240, heightFt: 450 },
        ],
      },
    ],
    [
      'JNU JUNEAU INTL, JUNEAU, AK. LDA Z RWY 8, AMDT 11A... PROCEDURE NA, PER FLIGHT CHECK.',
      'QPIAU',
      {
        kind: 'procedure',
        procedures: ['LDA Z RWY 8'],
        runways: ['08'],
        effect: 'unavailable',
        minima: [],
      },
    ],
    [
      'AERODROME OPERATING MINIMA INSTRUMENT APPROACH PROCEDURE RNP RWY 28L LPV MINIMA NOT AVAILABLE',
      'QPMXX',
      {
        kind: 'procedure',
        procedures: ['RNP RWY 28L'],
        runways: ['28L'],
        effect: 'limited',
        minima: [],
      },
    ],
    [
      'ILS RWY 04R GP UNMONITORED.',
      'QIGXX',
      {
        kind: 'navaid',
        system: 'glide_path',
        ident: null,
        runways: ['04R'],
        status: 'limited',
      },
    ],
    [
      'MOBILE CRANE PSN: 521118.9N 0205436.2E. HGT: 181FT AGL/538FT AMSL.',
      'QOBCE',
      {
        kind: 'obstacle',
        obstacle: 'CRANE',
        positions: [{ latitude: 52.18858, longitude: 20.91006 }],
        elevationFt: 538,
        heightFt: 181,
        isUnlit: false,
      },
    ],
    [
      'TOWER LGT (ASR 1049865) 401717.00N0745224.00W (2.8NM WNW TTN) 362.2FT (303.1FT AGL) U/S',
      'QOLAS',
      {
        kind: 'obstacle',
        obstacle: 'TOWER',
        positions: [{ latitude: 40.28806, longitude: -74.87333 }],
        elevationFt: 362,
        heightFt: 303,
        isUnlit: true,
      },
    ],
    [
      'AIRSPACE UAS WI AN AREA DEFINED AS 0.9NM RADIUS OF 301259N0973602W (3.8NM ENE AUS) SFC-200FT AGL',
      '',
      {
        kind: 'activity',
        activity: 'drones',
        positions: [{ latitude: 30.21639, longitude: -97.60056 }],
        radiusNm: 0.9,
        upperFt: 200,
      },
    ],
    ['RFFS CAT UPGRADED TO CAT 8', 'QFFCH', { kind: 'rescue', category: 8 }],
    [
      'ARFF STATUS RED FOR MIL ACFT CAT 1-10.',
      'QFFCG',
      { kind: 'rescue', category: null },
    ],
    [
      'TWY B3 CHANGED TO TWY B2 2609161957-PERM',
      '',
      { kind: 'rename', facility: 'taxiway', from: 'B3', to: 'B2' },
    ],
    [
      'TWY A BTN TWY A2 AND TWY A4 WIP CONST ADJ TO TWY EAST SIDE',
      'QMXHW',
      { kind: 'works', facility: 'taxiway', names: ['A'] },
    ],
    [
      'AD HOURS OF SERVICE: MON-SUN 0300-2230',
      'QFAAH',
      { kind: 'hours', hours: 'AD HOURS OF SERVICE: MON-SUN 0300-2230' },
    ],
    [
      'TRIGGER NOTAM - PERM AIRAC AIP AMDT 1/27',
      'QFATT',
      { kind: 'publication' },
    ],
  ])('reads "%s"', (text, qcode, fact) => {
    expect(read(text, qcode)).toEqual([fact]);
  });

  it('gives the widest wings a taxiway closed to wide ones still takes, in metres', () => {
    expect(
      read('TWY EA BTN TWY L AND TWY M CLSD TO ACFT WINGSPAN MORE THAN 118FT'),
    ).toEqual([
      expect.objectContaining({
        kind: 'closure',
        name: 'EA',
        from: 'L',
        to: 'M',
        isLimited: true,
        maxWingspan: 36,
      }),
    ]);
  });

  it('reads a snow report in the form before 2021', () => {
    expect(
      read('(SNOWTAM 2905 A)UUEE B)12231248 C)06C F)2/2/2 G)1/1/1 H)5/5/5'),
    ).toEqual([
      expect.objectContaining({
        kind: 'surface',
        names: ['06C'],
        codes: null,
        condition: 'WET/WET/WET',
      }),
    ]);
  });

  it('keeps the distances of each intersection apart', () => {
    expect(
      read(
        'DECLARED DISTANCES FOR TKOF RWY 35 FROM TWY INTERSECTIONS: TWY C: TORA 3125M TODA 3126M ASDA 3127M TWY D: TORA 2787M TODA 2788M ASDA 2789M',
        'QMDCH',
      ),
    ).toEqual([
      expect.objectContaining({ runways: ['35'], from: 'C', tora: 3125 }),
      expect.objectContaining({ runways: ['35'], from: 'D', tora: 2787 }),
    ]);
  });

  it.each<[string, object[]]>([
    [
      'RWY 26L: TWY 14: TORA 2350M, TODA 2500M, ASDA 2350M.',
      [{ runways: ['26L'], from: '14', tora: 2350, toda: 2500 }],
    ],
    [
      'THR RWY 30 DISPLACED 680M TOWARDS THR RWY 12. RWY 12: TORA 1000 M LDA 720 M. RWY 30: TORA 1000 M LDA 1000 M',
      [
        { runways: ['12'], lda: 720, displacedThreshold: null },
        { runways: ['30'], lda: 1000, displacedThreshold: 680 },
      ],
    ],
    [
      'THR 30 DISPLACED BY 360M TOWARDS ARP',
      [{ runways: ['30'], tora: null, displacedThreshold: 360 }],
    ],
  ])('reads the distances of "%s"', (text, facts) => {
    expect(read(text)).toEqual(
      facts.map((fact) => expect.objectContaining(fact)),
    );
  });

  it.each([
    'RWY 17 FROM INTERSECTIONS A AND B: TORA 1663M TORA 1500M',
    'RWY 01/19 REDUCED LEN DUE WIP THR DISPLACED 478M',
    'RWY 02R RWY 20L, 02L, 20R TORA 562M TODA 562M TORA 557M',
  ])('leaves out distances it cannot place in "%s"', (text) => {
    expect(
      read(text, 'QMDCH').filter(({ kind }) => kind === 'distances'),
    ).toEqual([]);
  });

  it.each([
    [
      'ILS RWY 15 U/S IF VIS GREATER THAN 1500M',
      'QICXX',
      { status: 'limited' },
    ],
    ['RFF UPGRADED FROM CAT 7 TO CAT 8.', 'QFFCH', { category: 8 }],
    [
      'KERBEN TOWER FREQ CHANGED TO 119.100 MHZ.',
      'QSTCF',
      { frequencies: [], replacement: '119.100' },
    ],
  ])('reads "%s" as it is now', (text, qcode, fact) => {
    expect(read(text, qcode)).toEqual([expect.objectContaining(fact)]);
  });

  it.each([
    'TWY D7 BTN TWY D AND TWY N CHANGED TO TWY K',
    'ARRIVALS LANDING V.C.BIRD TFC FROM SAN JUAN SECTOR 2',
    'CALL SIGN LAMPEDUSA TWR COMPLETELY WITHDRAWN',
  ])('finds nothing to report in "%s"', (text) => {
    expect(read(text)).toEqual([]);
  });

  it('reads an area closed to drones as a restricted area', () => {
    expect(
      read(
        'TEMPORARY RESTRICTED AREA FOR UNMANNED AIRCRAFT 592845N 0245805E',
        'QRRCA',
      ),
    ).toEqual([expect.objectContaining({ activity: 'restricted_area' })]);
  });

  it.each([
    'RWY 03L/21R REDUCED LENGTH. MAX TORA 2050M. DISTANCES VARY BY ENTRY POINT.',
    'WHEN RWY 11 IN OPR: THR 29 DISPLACED BY 1200M. RWY 29: TODA 2900M',
  ])('leaves out distances that depend on something else in "%s"', (text) => {
    expect(read(text)).toEqual([]);
  });

  it('leaves a trigger that announces a closure for the pilot to read', () => {
    expect(
      readNotamFacts({
        text: 'TRIGGER NOTAM - AIP SUP 1/27. TWY B CLSD',
        qcode: 'QMXTT',
        issuedAt: new Date('2026-12-23T12:00:00.000Z'),
      }),
    ).toEqual({ facts: [{ kind: 'publication' }], isUnderstood: false });
  });

  it('leaves out what it does not know', () => {
    expect(read('FOLLOW-ME COMPULSORY ON ACFT STAND 610', 'QMPXX')).toEqual([]);
  });
});
