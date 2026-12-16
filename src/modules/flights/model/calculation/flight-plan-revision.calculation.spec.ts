import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import {
  FlightPlanFacts,
  FlightPlanIdentity,
  FlightPlanMismatch,
} from '../flight-plan-revision.model';
import { Loadsheet } from '../loadsheet.model';
import {
  mapPlanFacts,
  mapPlannedLoadsheet,
} from '../mapper/simbrief-plan.mapper';
import {
  alternatesChanged,
  compareFlightPlans,
  findPlanMismatch,
  loadsheetsMatch,
  manifestRedraws,
} from './flight-plan-revision.calculation';

function plan(simbriefId: number): OperationalFlightPlan {
  const path = join(
    process.cwd(),
    'docker',
    'mock',
    'simbrief',
    `xml.fetcher-${simbriefId}-2.json`,
  );

  return JSON.parse(readFileSync(path, 'utf8')) as OperationalFlightPlan;
}

function facts(simbriefId: number): FlightPlanFacts {
  return mapPlanFacts(plan(simbriefId));
}

const RELEASE_1 = 700001;
const RELEASE_2_LATER_DEPARTURE = 700002;
const RELEASE_4_NEW_ROUTE_AND_CARGO = 700004;
const RELEASE_5_NEW_ALTERNATE = 700005;
const OTHER_REGISTRATION = 700011;
const OTHER_AIRCRAFT_TYPE = 700012;
const SEVEN_HOURS_LATER = 700013;
const OTHER_DESTINATION = 700014;
const OTHER_FLIGHT_NUMBER = 700015;
const SAME_PLAN_AGAIN = 700016;
const OTHER_DEPARTURE = 700017;
const OTHER_AIRLINE = 700018;
const SIX_HOURS_EARLIER = 700019;
const DLH_WITHOUT_ETOPS = 700021;
const DLH_WITH_ETOPS = 700022;
const UNRELATED = 700099;

function flightImportedFrom(simbriefId: number): FlightPlanIdentity {
  const imported = facts(simbriefId);

  return {
    departure: imported.departure,
    destination: imported.destination,
    aircraftType: imported.aircraftType,
    registration: imported.registration,
    airline: imported.airline,
    scheduledOffBlockTime: new Date(imported.estimated.offBlockTime),
  };
}

describe('mapPlanFacts', () => {
  it('reads what a revision is compared on from the plan', () => {
    expect(facts(RELEASE_1)).toEqual({
      requestId: 196938556,
      release: 1,
      generatedAt: '2026-12-15T11:10:57.000Z',
      airline: 'KLM',
      flightNumber: '123',
      atcCallsign: 'KLM123',
      departure: 'EHAM',
      destination: 'KJFK',
      aircraftType: 'A388',
      registration: 'N388SB',
      estimated: {
        offBlockTime: '2026-12-15T11:45:00.000Z',
        takeoffTime: '2026-12-15T12:05:00.000Z',
        arrivalTime: '2026-12-15T20:17:44.000Z',
        onBlockTime: '2026-12-15T20:32:44.000Z',
      },
      route: expect.stringMatching(/^BERG2S BERGI L60 PENIL/) as string,
      cruiseAltitude: 38000,
      routeDistance: 3339,
      timeEnroute: 493,
      alternates: ['KBWI', 'KPHL'],
      enrouteAlternate: 'CYQX',
      isEtops: false,
      etopsAirports: [],
      departureRunway: '24',
      arrivalRunway: '22L',
      tripFuel: 93.305,
      blockFuel: 109.821,
    });
  });

  it('reads the ETOPS airports of an ETOPS plan', () => {
    const etops = facts(DLH_WITH_ETOPS);

    expect(etops.isEtops).toBe(true);
    expect(etops.etopsAirports.length).toBeGreaterThan(0);
  });
});

describe('findPlanMismatch', () => {
  const flight = flightImportedFrom(RELEASE_1);

  it.each([
    ['a later departure', RELEASE_2_LATER_DEPARTURE],
    ['a new route and cargo', RELEASE_4_NEW_ROUTE_AND_CARGO],
    ['a new alternate', RELEASE_5_NEW_ALTERNATE],
    ['another flight number', OTHER_FLIGHT_NUMBER],
    ['the same plan again', SAME_PLAN_AGAIN],
    ['an off-block exactly six hours earlier', SIX_HOURS_EARLIER],
  ])('takes a plan with %s as this flight', (_, simbriefId) => {
    expect(findPlanMismatch(flight, facts(simbriefId))).toBeNull();
  });

  it.each([
    [
      'another departure airport',
      FlightPlanMismatch.Departure,
      OTHER_DEPARTURE,
    ],
    ['a completely different flight', FlightPlanMismatch.Departure, UNRELATED],
    ['another destination', FlightPlanMismatch.Destination, OTHER_DESTINATION],
    [
      'another aircraft type',
      FlightPlanMismatch.AircraftType,
      OTHER_AIRCRAFT_TYPE,
    ],
    [
      'another registration',
      FlightPlanMismatch.Registration,
      OTHER_REGISTRATION,
    ],
    ['another airline', FlightPlanMismatch.Airline, OTHER_AIRLINE],
    [
      'an off-block seven hours later',
      FlightPlanMismatch.DepartureTime,
      SEVEN_HOURS_LATER,
    ],
  ])('refuses a plan with %s', (_, mismatch, simbriefId) => {
    expect(findPlanMismatch(flight, facts(simbriefId))).toBe(mismatch);
  });

  it('measures the window from the schedule, which an accepted plan never moves', () => {
    const accepted = flightImportedFrom(RELEASE_2_LATER_DEPARTURE);
    const stillScheduledAtImport = {
      ...accepted,
      scheduledOffBlockTime: flight.scheduledOffBlockTime,
    };

    expect(
      findPlanMismatch(stillScheduledAtImport, facts(SEVEN_HOURS_LATER)),
    ).toBe(FlightPlanMismatch.DepartureTime);
  });
});

describe('compareFlightPlans', () => {
  it('names only the times and the fuel when the departure moved', () => {
    const changes = compareFlightPlans(
      facts(RELEASE_1),
      facts(RELEASE_2_LATER_DEPARTURE),
    );

    expect(changes.estimatedTimes?.before.offBlockTime).toBe(
      '2026-12-15T11:45:00.000Z',
    );
    expect(changes.estimatedTimes?.after.offBlockTime).toBe(
      '2026-12-15T12:45:00.000Z',
    );
    expect(changes.tripFuel).toEqual({ before: 93.305, after: 93.969 });
    expect(changes.route).toBeNull();
    expect(changes.alternates).toBeNull();
    expect(changes.flightNumber).toBeNull();
    expect(changes.etops).toBeNull();
    expect(changes.departureRunway).toBeNull();
  });

  it('names the route, the level and the distance of a new route', () => {
    const changes = compareFlightPlans(
      facts(RELEASE_2_LATER_DEPARTURE),
      facts(RELEASE_4_NEW_ROUTE_AND_CARGO),
    );

    expect(changes.route?.after).toMatch(/^VALK3S IDRID L980/);
    expect(changes.cruiseAltitude).toEqual({ before: 38000, after: 34000 });
    expect(changes.routeDistance).toEqual({ before: 3339, after: 3525 });
    expect(changes.estimatedTimes).not.toBeNull();
    expect(changes.alternates).toBeNull();
  });

  it('names the alternates added and removed', () => {
    const changes = compareFlightPlans(
      facts(RELEASE_4_NEW_ROUTE_AND_CARGO),
      facts(RELEASE_5_NEW_ALTERNATE),
    );

    expect(changes.alternates).toEqual({
      before: ['KBWI', 'KPHL'],
      after: ['KBOS', 'KBWI', 'KPHL'],
      added: ['KBOS'],
      removed: [],
    });
    expect(changes.route).toBeNull();
    expect(changes.estimatedTimes).toBeNull();
  });

  it('names the flight number and the ATC callsign', () => {
    const changes = compareFlightPlans(
      facts(RELEASE_1),
      facts(OTHER_FLIGHT_NUMBER),
    );

    expect(changes.flightNumber).toEqual({ before: '123', after: '124' });
    expect(changes.atcCallsign).toEqual({
      before: 'KLM123',
      after: 'KLM124',
    });
  });

  it('names nothing for the same plan generated again', () => {
    expect(
      Object.values(
        compareFlightPlans(facts(RELEASE_1), facts(SAME_PLAN_AGAIN)),
      ).every((change) => change === null),
    ).toBe(true);
  });

  it('names the ETOPS airports a plan starts and stops using', () => {
    const added = compareFlightPlans(
      facts(DLH_WITHOUT_ETOPS),
      facts(DLH_WITH_ETOPS),
    ).etops;
    const removed = compareFlightPlans(
      facts(DLH_WITH_ETOPS),
      facts(DLH_WITHOUT_ETOPS),
    ).etops;

    expect(added?.before).toBe(false);
    expect(added?.after).toBe(true);
    expect(added?.airportsAdded.length).toBeGreaterThan(0);
    expect(removed?.after).toBe(false);
    expect(removed?.airportsRemoved).toEqual(added?.airportsAdded);
  });
});

describe('alternatesChanged', () => {
  it('follows destination, enroute and ETOPS airports', () => {
    expect(
      alternatesChanged(facts(RELEASE_1), facts(RELEASE_2_LATER_DEPARTURE)),
    ).toBe(false);
    expect(
      alternatesChanged(
        facts(RELEASE_4_NEW_ROUTE_AND_CARGO),
        facts(RELEASE_5_NEW_ALTERNATE),
      ),
    ).toBe(true);
    expect(
      alternatesChanged(facts(DLH_WITHOUT_ETOPS), facts(DLH_WITH_ETOPS)),
    ).toBe(true);
  });
});

describe('loadsheetsMatch', () => {
  const loadsheetOf = (simbriefId: number): Loadsheet =>
    mapPlannedLoadsheet(plan(simbriefId));

  it('matches the loadsheet of the same plan generated again', () => {
    expect(
      loadsheetsMatch(loadsheetOf(RELEASE_1), loadsheetOf(SAME_PLAN_AGAIN)),
    ).toBe(true);
  });

  it('keeps the split the current revision recorded out of the comparison', () => {
    const current = {
      ...loadsheetOf(RELEASE_1),
      passengersByCabin: { first: 14, business: 76, economy: 283 },
    };

    expect(loadsheetsMatch(current, loadsheetOf(SAME_PLAN_AGAIN))).toBe(true);
  });

  it('sees a change of passengers or of fuel alone', () => {
    expect(
      loadsheetsMatch(
        loadsheetOf(RELEASE_1),
        loadsheetOf(RELEASE_2_LATER_DEPARTURE),
      ),
    ).toBe(false);
    expect(
      loadsheetsMatch(
        loadsheetOf(RELEASE_4_NEW_ROUTE_AND_CARGO),
        loadsheetOf(RELEASE_5_NEW_ALTERNATE),
      ),
    ).toBe(false);
  });

  it('ignores a difference below a kilogram', () => {
    const current = loadsheetOf(RELEASE_1);

    expect(
      loadsheetsMatch(current, { ...current, cargo: current.cargo + 0.0001 }),
    ).toBe(true);
  });
});

describe('manifestRedraws', () => {
  const loadsheetOf = (simbriefId: number): Loadsheet =>
    mapPlannedLoadsheet(plan(simbriefId));

  it('draws everything for the first loadsheet', () => {
    expect(manifestRedraws(null, loadsheetOf(RELEASE_1))).toEqual({
      passengerList: true,
      cargoManifest: true,
    });
  });

  it('draws everything again when the passengers change', () => {
    expect(
      manifestRedraws(
        loadsheetOf(RELEASE_1),
        loadsheetOf(RELEASE_2_LATER_DEPARTURE),
      ),
    ).toEqual({ passengerList: true, cargoManifest: true });
  });

  it('keeps the passenger list when only the cargo changes', () => {
    const before = loadsheetOf(RELEASE_1);

    expect(
      manifestRedraws(before, {
        ...before,
        cargo: before.cargo + 2,
        payload: before.payload + 2,
      }),
    ).toEqual({ passengerList: false, cargoManifest: true });
  });

  it('draws nothing again when only the fuel changes', () => {
    expect(
      manifestRedraws(
        loadsheetOf(RELEASE_4_NEW_ROUTE_AND_CARGO),
        loadsheetOf(RELEASE_5_NEW_ALTERNATE),
      ),
    ).toEqual({ passengerList: false, cargoManifest: false });
  });

  it('draws the passenger list again for a split stated differently', () => {
    const before = {
      ...loadsheetOf(RELEASE_1),
      passengersByCabin: { business: 76, economy: 297 },
    };

    expect(
      manifestRedraws(before, {
        ...before,
        passengersByCabin: { business: 70, economy: 303 },
      }).passengerList,
    ).toBe(true);
  });
});
