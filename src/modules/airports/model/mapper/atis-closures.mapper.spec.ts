import { Closure, ClosureExtent, ClosureFacility } from '../closure.model';
import { quoteAtisClosures, readAtisClosures } from './atis-closures.mapper';

const { Apron, Runway, Taxiway } = ClosureFacility;

function closed(
  facility: ClosureFacility,
  name: string,
  closure: Partial<Closure> = {},
): Closure {
  return {
    facility,
    name,
    extent: ClosureExtent.Whole,
    from: null,
    to: null,
    isLimited: false,
    maxWingspan: null,
    ...closure,
  };
}

function between(name: string, from: string, to: string): Closure {
  return closed(Taxiway, name, { extent: ClosureExtent.Between, from, to });
}

describe('readAtisClosures', () => {
  it('reads an ATIS written for a voice', () => {
    const atis =
      'Logan airport, information Delta. ILS runway 4 right approach in use. Departing runway 33 left. Runway 4 left, 22 right is closed. Taxiway Tango is out of service. Taxiway Papa is out of service between Echo and runway 22 left. Taxiway Delta is out of service between runway 22 left and Charlie. Advise on initial contact you have information Delta.';

    expect(readAtisClosures(atis)).toEqual({
      closures: [
        closed(Runway, '04L'),
        closed(Runway, '22R'),
        closed(Taxiway, 'T'),
        between('P', 'E', '22L'),
        between('D', '22L', 'C'),
      ],
      isUnderstood: true,
    });
  });

  it('reads the same from a digital ATIS', () => {
    const atis =
      'BOS ATIS INFO E 1154Z. ILS RY 4R APCH IN USE. DEPG RY 33L. NOTAMS... RY 4L/22R CLSD, TWY T CLSD, TWY P CLSD BTN TWY E AND RY 22L, TWY D CLSD BTN RY 22L AND TWY C. ...ADVS YOU HAVE INFO E.';

    expect(readAtisClosures(atis)).toEqual({
      closures: [
        closed(Runway, '04L'),
        closed(Runway, '22R'),
        closed(Taxiway, 'T'),
        between('P', 'E', '22L'),
        between('D', '22L', 'C'),
      ],
      isUnderstood: true,
    });
  });

  it.each<[string, Closure[]]>([
    [
      'TWY N CLSD, TWY F CLSD BTN TWY, M AND TWY A.',
      [closed(Taxiway, 'N'), between('F', 'M', 'A')],
    ],
    ['TWY W CLSD, BTN RWY, 27R AND TWY S.', [between('W', '27R', 'S')]],
    ['E1 CLSD BTWN, B9 AND B11.', [between('E1', 'B9', 'B11')]],
    [
      'TWY V CLOSED, B CLOSED BETWEEN TWY E AND TWY G.',
      [closed(Taxiway, 'V'), between('B', 'E', 'G')],
    ],
    [
      'TWY D5 CLSD NORTH OF, TWY C.',
      [closed(Taxiway, 'D5', { extent: ClosureExtent.Part, from: 'C' })],
    ],
    [
      'RWY 2 5 LEFT 7 RIGHT CLSD.',
      [closed(Runway, '25L'), closed(Runway, '07R')],
    ],
    [
      'TAXIWAY GOLF 2 CLOSED TO AIRCRAFT WITH WINGSPAN MORE THAN 118FT.',
      [closed(Taxiway, 'G2', { isLimited: true, maxWingspan: 36 })],
    ],
    [
      'TWY A 5, A 6, A 7 AND INT TWY A 2 CLSD.',
      [
        closed(Taxiway, 'A5'),
        closed(Taxiway, 'A6'),
        closed(Taxiway, 'A7'),
        closed(Taxiway, 'A2', { extent: ClosureExtent.Part }),
      ],
    ],
    ['SOUTH CARGO RAMP CLSD.', [closed(Apron, 'SOUTH CARGO RAMP')]],
    ['RWY 36R CLSD.', [closed(Runway, '36R'), closed(Runway, '18L')]],
    [
      'RUNWAY 4 LEFT IS CURRENTLY CLOSED. TAXIWAY TANGO IS ALSO CLOSED.',
      [closed(Runway, '04L'), closed(Runway, '22R'), closed(Taxiway, 'T')],
    ],
    [
      'TWY T CLSD UNTIL 1000Z, TWY M CLSD, OPENS AT 1200Z.',
      [closed(Taxiway, 'T'), closed(Taxiway, 'M')],
    ],
    ['TWY T CLSD QNH 1013 INFO E 1154Z.', [closed(Taxiway, 'T')]],
    ['WARN RWY 09/27 CLOSED.', [closed(Runway, '09'), closed(Runway, '27')]],
  ])('reads "%s"', (atis, closures) => {
    expect(readAtisClosures(atis)).toEqual({ closures, isUnderstood: true });
  });

  it.each([
    'ILS RWY 26 OTS, RY 9R, 27L CL LGTS OTS, RY 27R PAPI OTS, TWY S5, S6 CL LGTS OTS.',
    'RUNWAY 8 VOR APPROACH OTS. RWY 19R TWY LEADOFF LIGHTS OTS.',
    'SJC TWR CLSD. FEDEX RAMP CONTROL CLOSED.',
    'SIMUL DEPS, DEPG RWYS, 8R, 9L. ...ADVS YOU HAVE INFO N.',
  ])('closes nothing for "%s"', (atis) => {
    expect(readAtisClosures(atis)).toEqual({
      closures: [],
      isUnderstood: true,
    });
  });

  it.each([
    'RUNWAY 9R HOLDING PAD CLSD.',
    'TAXIWAY ALPHA AT CHARLIE CLOSED.',
    'S4 INT CLSD.',
    'NUMEROUS TWY CLOSURES.',
    'RWY 22R CLSD 0200-1000.',
    'RWY 22R CLSD AT 0300Z.',
    'RWY 22R CLSD NIGHTLY.',
    'TWY B CLSD BTN 0500 AND 1300.',
    'RWY 4L WILL BE CLSD AT 0300Z.',
    'RWY 4L WILL CLOSE AT 0300Z.',
  ])('says it could not read "%s"', (atis) => {
    expect(readAtisClosures(atis)).toEqual({
      closures: [],
      isUnderstood: false,
    });
  });

  it('reads what is closed now beside what closes later', () => {
    expect(
      readAtisClosures('TWY A CLSD, RWY 22R CLSD 0200-1000, TWY B CLSD.'),
    ).toEqual({
      closures: [closed(Taxiway, 'A'), closed(Taxiway, 'B')],
      isUnderstood: false,
    });
  });
});

function quotesIn(atis: string): [string, string | null][] {
  const { closures } = readAtisClosures(atis);

  return quoteAtisClosures(atis, closures).map(({ name, text }) => [
    name,
    text,
  ]);
}

describe('quoteAtisClosures', () => {
  it('quotes the sentence that closes each place, as published', () => {
    const atis =
      'Logan airport, information Delta. Departing runway 33 left. Runway 4 left, 22 right is closed. Taxiway Tango is out of service. Taxiway Papa is out of service between Echo and runway 22 left.';

    expect(quotesIn(atis)).toEqual([
      ['04L', 'Runway 4 left, 22 right is closed'],
      ['22R', 'Runway 4 left, 22 right is closed'],
      ['T', 'Taxiway Tango is out of service'],
      ['P', 'Taxiway Papa is out of service between Echo and runway 22 left'],
    ]);
  });

  it('quotes only its own part of a list of closures', () => {
    const atis =
      'NOTAMS... RY 4L/22R CLSD, TWY T CLSD, TWY P CLSD BTN TWY E AND RY 22L. ...ADVS YOU HAVE INFO E.';

    expect(quotesIn(atis)).toEqual([
      ['04L', 'RY 4L/22R CLSD'],
      ['22R', 'RY 4L/22R CLSD'],
      ['T', 'TWY T CLSD'],
      ['P', 'TWY P CLSD BTN TWY E AND RY 22L'],
    ]);
  });

  it('quotes nothing when no sentence closes it on its own', () => {
    const [closure] = readAtisClosures('TWY T CLSD.').closures;

    expect(quoteAtisClosures('RWY 04L IN USE.', [closure])).toEqual([
      { ...closure, text: null },
    ]);
  });
});
