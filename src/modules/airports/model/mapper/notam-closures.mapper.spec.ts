import { Closure, ClosureExtent, ClosureFacility } from '../closure.model';
import { readNotamClosures } from './notam-closures.mapper';

const { Airport, Runway, Taxiway, Stand, Apron } = ClosureFacility;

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

function part(
  name: string,
  from: string | null,
  to: string | null = null,
): Closure {
  return closed(Taxiway, name, { extent: ClosureExtent.Part, from, to });
}

describe('readNotamClosures', () => {
  it.each<[string, Closure[]]>([
    [
      'DAILY 2200-0330 RWY 07L/25R CLSD.',
      [closed(Runway, '07L'), closed(Runway, '25R')],
    ],
    [
      'DAILY 2200-0400 RWY 18 CLSD.',
      [closed(Runway, '18'), closed(Runway, '36')],
    ],
    ['RWY 26L CLSD.', [closed(Runway, '26L'), closed(Runway, '08R')]],
    ['RWY 31 CLSD TO LANDINGS.', [closed(Runway, '31', { isLimited: true })]],
    ['AD CLSD.', [closed(Airport, 'AD')]],
    ['TWY WY AND ZB CLSD', [closed(Taxiway, 'WY'), closed(Taxiway, 'ZB')]],
    ["TWY 'G' CLSD DUE TO WIP.", [closed(Taxiway, 'G')]],
    [
      'TWY T1 AND TWY T12 CLSD TO TFC.',
      [closed(Taxiway, 'T1'), closed(Taxiway, 'T12')],
    ],
    [
      'TWY G CLSD TO TFC BTN TWY E1O AND TWY E1B OPN TO TFC.',
      [closed(Taxiway, 'G')],
    ],
    ['TWY E4 CLSD EXC INT TWY E AND INT TWY F.', [closed(Taxiway, 'E4')]],
    [
      '04 08 10-11 1530/2130 TWY C1 THRU C3 CLSD DUE TO MAINT',
      [closed(Taxiway, 'C1'), closed(Taxiway, 'C2'), closed(Taxiway, 'C3')],
    ],
    [
      'PARKING STAND NR.310,311 CLSD DUE TO WIP.',
      [closed(Stand, '310'), closed(Stand, '311')],
    ],
    [
      "AIRCRAFT STAND '509' CLOSED RMK:ICAO SIGNALS PROVIDED",
      [closed(Stand, '509')],
    ],
  ])('reads a whole closure from "%s"', (text, closures) => {
    expect(readNotamClosures(text)).toEqual({ closures, isUnderstood: true });
  });

  it.each<[string, Closure[]]>([
    ['TWY ZS CLSD BTN TWY X AND TWY Z', [between('ZS', 'X', 'Z')]],
    ['TWY C CLSD BTN TWY, S AND TWY Z', [part('C', null)]],
    ['TWY A NORTH CLSD BTN TWY C AND TWY E.', [between('A', 'C', 'E')]],
    [
      'TWY WP BTN RWY 18L/36R AND TWY F, TWY WR BTN APCH END RWY 36R AND TWY G CLSD',
      [between('WP', '18L', 'F'), between('WR', '36R', 'G')],
    ],
    [
      'TWY EA, TWY B BTN TWY DB AND TWY A7 CLSD',
      [closed(Taxiway, 'EA'), between('B', 'DB', 'A7')],
    ],
    [
      'TWY D,E(BTN A AND D),S CLSD DUE TO MAINT',
      [closed(Taxiway, 'D'), between('E', 'A', 'D'), closed(Taxiway, 'S')],
    ],
    [
      'TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.',
      [{ ...between('V', 'S2', 'Y'), isLimited: true }],
    ],
    [
      'TWY V CLSD TO ACFT B748, TWY W BTN TWY A AND TWY B CLSD',
      [closed(Taxiway, 'V', { isLimited: true }), between('W', 'A', 'B')],
    ],
  ])('places a closed stretch from "%s"', (text, closures) => {
    expect(readNotamClosures(text)).toEqual({ closures, isUnderstood: true });
  });

  it.each<[string, Closure[]]>([
    [
      'TWY W SOUTH OF DP2 CLSD. TWY W9 CLSD.',
      [part('W', 'DP2'), closed(Taxiway, 'W9')],
    ],
    [
      'JFK TWY VA BTN TERMINAL 7 RAMP AND TWY A CLSD',
      [part('VA', 'TERMINAL 7 RAMP', 'A')],
    ],
    ['TWY F BTN TWY A AND TWY WR SOUTH 800FT CLSD', [part('F', 'A', 'WR')]],
    [
      "PORTION OF TWY 'A' EAST OF PRKG PSN 22 CLSD DUE WIP.",
      [part('A', 'PRKG PSN 22')],
    ],
    ['TWY A7 AND INT TWY A2 CLSD', [closed(Taxiway, 'A7'), part('A2', null)]],
    ['INT TWY A AND TWY B CLSD', [part('A', null), part('B', null)]],
    ['TWY A(INT OF B3),A3S CLSD', [part('A', 'B3'), closed(Taxiway, 'A3S')]],
  ])('keeps a stretch a map cannot place apart in "%s"', (text, closures) => {
    expect(readNotamClosures(text)).toEqual({ closures, isUnderstood: true });
  });

  it.each<[string, Closure[]]>([
    [
      'RWY 17R/35L CLSD TO LANDING TFC DUE TO CONST.',
      [
        closed(Runway, '17R', { isLimited: true }),
        closed(Runway, '35L', { isLimited: true }),
      ],
    ],
    [
      'RWY24R NOT AVBL FOR LANDING DUE TO WIP.',
      [closed(Runway, '24R', { isLimited: true })],
    ],
    [
      'APRON TXL M CLSD TO ACFT WINGSPAN MORE THAN 118FT',
      [closed(Taxiway, 'M', { isLimited: true, maxWingspan: 36 })],
    ],
    [
      'AD AP CLSD TO NON SKED TRANSIENT GA ACFT EXC 24HR PPR',
      [closed(Airport, 'AD', { isLimited: true })],
    ],
    [
      'AUS APRON MAINT RAMP CLSD TO ACFT WINGSPAN MORE THAN 118FT',
      [closed(Apron, 'MAINT RAMP', { isLimited: true, maxWingspan: 36 })],
    ],
  ])('marks a closure to some traffic only in "%s"', (text, closures) => {
    expect(readNotamClosures(text)).toEqual({ closures, isUnderstood: true });
  });

  it('counts a runway closed in part and to all landings and takeoffs as closed', () => {
    const text =
      "RWY 07R/25L BTN TWY 'B2' AND TWY 'D' CLSD. FOR RUNWAY PAVEMENT WORK. RWY 07R/25L NOT AVAILABLE FOR LANDING AND TAKEOFF.";

    expect(readNotamClosures(text)).toEqual({
      closures: [closed(Runway, '07R'), closed(Runway, '25L')],
      isUnderstood: true,
    });
  });

  it.each<[string, Closure[]]>([
    ['RWY 14/32 CLSD EXC TAX', [closed(Runway, '14'), closed(Runway, '32')]],
    [
      'RWY 02/20 CLSD DUE TO WIP, EXCEPT FOR HOSP AND MEDEVAC HELICOPTERS',
      [
        closed(Runway, '02', { isLimited: true }),
        closed(Runway, '20', { isLimited: true }),
      ],
    ],
    [
      'CUST RAMP CLSD ACFT WINGSPAN MORE THAN 79FT',
      [closed(Apron, 'CUST RAMP', { isLimited: true, maxWingspan: 24.1 })],
    ],
    [
      'ACFT STANDS A3,A4 AND A5 ARE CLSD DUE TO MAINTENANCE WORKS',
      [closed(Stand, 'A3'), closed(Stand, 'A4'), closed(Stand, 'A5')],
    ],
    [
      'ACFT STANDS 41-43 CLSD',
      [closed(Stand, '41'), closed(Stand, '42'), closed(Stand, '43')],
    ],
    ['AIRCRAFT STAND &apos;509&apos; CLOSED', [closed(Stand, '509')]],
    ['TWY C1 CLSD ABEAM STANDS 204-206', [part('C1', null)]],
    ['A SEGMENT OF TWY N ABM STANDS A3,A4 AND A5 IS CLSD', [part('N', null)]],
    ['TWY Z BLUE 1 CLSD', [closed(Taxiway, 'Z BLUE 1')]],
  ])('reads "%s"', (text, closures) => {
    expect(readNotamClosures(text)).toEqual({ closures, isUnderstood: true });
  });

  it('says it could not read a closure only the Q-code tells', () => {
    expect(readNotamClosures('LINK K4 NOT AVBL', 'QMXLC')).toEqual({
      closures: [],
      isUnderstood: false,
    });
  });

  it.each([
    'ILS RWY 18R U/S',
    'APRON ECHO EDGE LIGHTS U/S',
    'WDI RWY 26 U/S',
    'LIGHTING SYSTEM OF TWY W, TWY T AND TWY A U/S.',
    'AD NOT AVBL AS COMMERCIAL ALTERNATE FOR PASSENGER ACFT TYPE B747-8',
    'CRANE WILL ONLY OPR WHEN RWY 09R/27L IS CLSD.',
    'RWY 01R/19L NOT CLSD AS SPECIFIED IN ES-AIP.',
    'TWY Y CL LGT BTN TWY H AND TWY E U/S',
    'TWY KD BTN RWY 13R/31L AND TWY A LGT U/S',
    'RWY 36R TWY A RWY ENTRANCE LGT U/S',
    'NAV ILS RWY 18L U/S',
    'TWY B1 REFLECTIVE EDGE SIGNS NOT AVBL.',
    'RWY 05L/23R ONLY AVBL AS A BACK-UP FOR 05R/23L.',
    'TWY S17 SOUTH OF TWY S NOT PERMITTED FOR ACFT TYPE A388.',
    'EPGD ARO CLSD.',
    'AVBL CROSS RWY 16R/34L VIA TWY OTHER THAN CLSD TWY',
    'SVC BARROW FSS CLSD BRW 123.6 CTAF ONLY REMOTE AP ADVISORY SER NOT AVBL',
  ])('finds nothing closed in "%s"', (text) => {
    expect(readNotamClosures(text)).toEqual({
      closures: [],
      isUnderstood: true,
    });
  });

  it.each([
    'RWY 09L/27R ENRTY/EXIT AT AB11/A11 CLSD.',
    'SEVERAL TWYS, ACFT STANDS AND HOLDING POSITIONS CLSD.',
  ])('says it could not read "%s"', (text) => {
    expect(readNotamClosures(text)).toEqual({
      closures: [],
      isUnderstood: false,
    });
  });
});
