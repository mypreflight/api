import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import { FuelImpactKind } from '../fuel-plan.model';
import {
  mapAlternateLegs,
  mapFuelImpacts,
  mapFuelPlan,
  parseStepClimbs,
  parseWindComponent,
} from './fuel-plan.mapper';

const airportIds: Record<string, string> = {
  KBOS: 'id-kbos',
  KPHL: 'id-kphl',
};

const resolveAirportId = (icaoCode: string): string | undefined =>
  airportIds[icaoCode];

const minusTwoThousand = {
  time_enroute: '29640',
  time_difference: '-38',
  enroute_burn: '43027',
  burn_difference: '257',
  ramp_fuel: '51427',
  initial_fl: '340',
  initial_tas: '474',
  initial_mach: '0.82',
  cost_index: '30',
};

function plan(fields: Partial<OperationalFlightPlan>): OperationalFlightPlan {
  return { params: { units: 'kgs' }, ...fields } as OperationalFlightPlan;
}

describe('parseWindComponent', () => {
  it('reads a component written with M as a headwind', () => {
    expect(parseWindComponent('M012')).toBe(-12);
  });

  it('reads a component written with P as a tailwind', () => {
    expect(parseWindComponent('P012')).toBe(12);
  });

  it('reads a plain component as written', () => {
    expect(parseWindComponent('32')).toBe(32);
    expect(parseWindComponent('-9')).toBe(-9);
  });

  it('reads a calm component as zero whichever way it is written', () => {
    expect(parseWindComponent('M000')).toBe(0);
    expect(parseWindComponent('P000')).toBe(0);
  });

  it('reads a component the plan leaves out or writes empty as null', () => {
    expect(parseWindComponent(undefined)).toBeNull();
    expect(parseWindComponent({})).toBeNull();
    expect(parseWindComponent('')).toBeNull();
    expect(parseWindComponent('n/a')).toBeNull();
  });
});

describe('parseStepClimbs', () => {
  it('reads each fix with the altitude it climbs to', () => {
    expect(parseStepClimbs('KJFK/0350/ALLRY/0360/BEXET/0370')).toEqual([
      { ident: 'KJFK', altitude: 35000 },
      { ident: 'ALLRY', altitude: 36000 },
      { ident: 'BEXET', altitude: 37000 },
    ]);
  });

  it('reads a plan flown at one level as its departure alone', () => {
    expect(parseStepClimbs('EDDF/0360')).toEqual([
      { ident: 'EDDF', altitude: 36000 },
    ]);
  });

  it('skips a pair whose level it cannot read', () => {
    expect(parseStepClimbs('EDDF/0360/MALOT/F370/TUDEP/0400')).toEqual([
      { ident: 'EDDF', altitude: 36000 },
      { ident: 'TUDEP', altitude: 40000 },
    ]);
  });

  it('ignores a fix written without a level', () => {
    expect(parseStepClimbs('EDDF/0360/MALOT')).toEqual([
      { ident: 'EDDF', altitude: 36000 },
    ]);
  });

  it('reads no step climbs where the plan names none', () => {
    expect(parseStepClimbs(undefined)).toEqual([]);
    expect(parseStepClimbs({})).toEqual([]);
    expect(parseStepClimbs('')).toEqual([]);
  });
});

describe('mapAlternateLegs', () => {
  const boston = {
    icao_code: 'KBOS',
    cruise_altitude: '30000',
    distance: '187',
    air_distance: '179',
    avg_wind_comp: 'P018',
    ete: '2460',
    burn: '3546',
  };

  it('maps every alternate in the order of the plan, the first as planned', () => {
    const legs = mapAlternateLegs(
      plan({ alternate: [boston, { ...boston, icao_code: 'KPHL' }] }),
      resolveAirportId,
    );

    expect(legs.map((leg) => [leg.airportId, leg.ordinal])).toEqual([
      ['id-kbos', 1],
      ['id-kphl', 2],
    ]);
  });

  it('maps the figures of a leg', () => {
    expect(
      mapAlternateLegs(plan({ alternate: [boston] }), resolveAirportId),
    ).toEqual([
      {
        airportId: 'id-kbos',
        ordinal: 1,
        distanceNm: 187,
        airDistanceNm: 179,
        cruiseAltitude: 30000,
        timeSeconds: 2460,
        burnKg: 3546,
        averageWindComponent: 18,
      },
    ]);
  });

  it('maps a single alternate the plan writes outside of an array', () => {
    expect(
      mapAlternateLegs(plan({ alternate: boston }), resolveAirportId),
    ).toHaveLength(1);
  });

  it('converts the burn of a plan generated in pounds to kilograms', () => {
    const [leg] = mapAlternateLegs(
      plan({ params: { units: 'lbs' } as never, alternate: boston }),
      resolveAirportId,
    );

    expect(leg.burnKg).toBe(1608);
  });

  it('skips an alternate whose airport is not resolved, keeping the plan order of the rest', () => {
    const legs = mapAlternateLegs(
      plan({
        alternate: [{ ...boston, icao_code: 'KXXX' }, { icao_code: 'KPHL' }],
      }),
      resolveAirportId,
    );

    expect(legs.map((leg) => [leg.airportId, leg.ordinal])).toEqual([
      ['id-kphl', 2],
    ]);
  });

  it('reports a figure the plan leaves out or writes empty as null', () => {
    const [leg] = mapAlternateLegs(
      plan({ alternate: { icao_code: 'KPHL', burn: {}, ete: {} } }),
      resolveAirportId,
    );

    expect(leg).toEqual({
      airportId: 'id-kphl',
      ordinal: 1,
      distanceNm: null,
      airDistanceNm: null,
      cruiseAltitude: null,
      timeSeconds: null,
      burnKg: null,
      averageWindComponent: null,
    });
  });

  it('maps nothing from an alternate written as an empty element', () => {
    expect(mapAlternateLegs(plan({ alternate: {} }), resolveAirportId)).toEqual(
      [],
    );
  });
});

describe('mapFuelImpacts', () => {
  it('maps the figures of an impact, its initial level in feet', () => {
    expect(
      mapFuelImpacts(plan({ impacts: { minus_2000ft: minusTwoThousand } })),
    ).toEqual([
      {
        kind: FuelImpactKind.LevelMinus2000,
        timeSeconds: 29640,
        timeDifferenceSeconds: -38,
        tripBurnKg: 43027,
        burnDifferenceKg: 257,
        rampFuelKg: 51427,
        initialAltitude: 34000,
        costIndex: 30,
      },
    ]);
  });

  it('leaves out an impact the plan could not compute', () => {
    const impacts = mapFuelImpacts(
      plan({
        impacts: {
          minus_2000ft: minusTwoThousand,
          plus_2000ft: {},
          plus_4000ft: {},
          plus_6000ft: {},
        },
      }),
    );

    expect(impacts.map((impact) => impact.kind)).toEqual([
      FuelImpactKind.LevelMinus2000,
    ]);
  });

  it('orders the impacts by kind, whatever order the plan writes them in', () => {
    const impacts = mapFuelImpacts(
      plan({
        impacts: {
          zfw_minus_1000: minusTwoThousand,
          zfw_plus_1000: minusTwoThousand,
          lower_ci: minusTwoThousand,
          higher_ci: minusTwoThousand,
          plus_2000ft: minusTwoThousand,
          minus_2000ft: minusTwoThousand,
          minus_4000ft: minusTwoThousand,
          minus_6000ft: minusTwoThousand,
        },
      }),
    );

    expect(impacts.map((impact) => impact.kind)).toEqual([
      FuelImpactKind.LevelMinus6000,
      FuelImpactKind.LevelMinus4000,
      FuelImpactKind.LevelMinus2000,
      FuelImpactKind.LevelPlus2000,
      FuelImpactKind.CostIndexHigher,
      FuelImpactKind.CostIndexLower,
      FuelImpactKind.ZeroFuelWeightPlus1000,
      FuelImpactKind.ZeroFuelWeightMinus1000,
    ]);
  });

  it('converts the fuel of a plan generated in pounds to kilograms', () => {
    const [impact] = mapFuelImpacts(
      plan({
        params: { units: 'lbs' } as never,
        impacts: {
          lower_ci: { ...minusTwoThousand, burn_difference: '-1900' },
        },
      }),
    );

    expect(impact.tripBurnKg).toBe(19517);
    expect(impact.burnDifferenceKg).toBe(-862);
    expect(impact.rampFuelKg).toBe(23327);
    expect(impact.timeSeconds).toBe(29640);
  });

  it('maps no impacts from a plan without them', () => {
    expect(mapFuelImpacts(plan({}))).toEqual([]);
    expect(mapFuelImpacts(plan({ impacts: {} }))).toEqual([]);
  });
});

describe('mapFuelPlan', () => {
  it('maps the cruise figures of the plan', () => {
    const fuelPlan = mapFuelPlan(
      plan({
        general: {
          costindex: '30',
          initial_altitude: '36000',
          stepclimb_string: 'EDDF/0360/MALOT/0370/TUDEP/0400',
          avg_wind_comp: 'M047',
          route_distance: '3421',
          air_distance: '3797',
        } as OperationalFlightPlan['general'],
      }),
      resolveAirportId,
    );

    expect(fuelPlan).toEqual({
      costIndex: 30,
      initialAltitude: 36000,
      stepClimbs: [
        { ident: 'EDDF', altitude: 36000 },
        { ident: 'MALOT', altitude: 37000 },
        { ident: 'TUDEP', altitude: 40000 },
      ],
      averageWindComponent: -47,
      routeDistanceNm: 3421,
      airDistanceNm: 3797,
      alternates: [],
      impacts: [],
    });
  });

  it('keeps an alternate without figures beside the figures of the plan', () => {
    const fuelPlan = mapFuelPlan(
      plan({
        general: { costindex: '30' } as OperationalFlightPlan['general'],
        alternate: [{ icao_code: 'KBOS' }],
      }),
      resolveAirportId,
    );

    expect(fuelPlan?.alternates).toHaveLength(1);
    expect(fuelPlan?.alternates[0].burnKg).toBeNull();
  });

  it('maps a plan whose only figures are its impacts', () => {
    const fuelPlan = mapFuelPlan(
      plan({ impacts: { minus_2000ft: minusTwoThousand } }),
      resolveAirportId,
    );

    expect(fuelPlan?.impacts).toHaveLength(1);
    expect(fuelPlan?.costIndex).toBeNull();
    expect(fuelPlan?.stepClimbs).toEqual([]);
  });

  it('maps no plan where the plan carries none of these figures', () => {
    expect(
      mapFuelPlan(
        plan({
          general: {
            icao_airline: 'DLH',
            flight_number: '82',
          } as OperationalFlightPlan['general'],
          alternate: [{ icao_code: 'KBOS' }, { icao_code: 'KPHL' }],
          impacts: { plus_2000ft: {} },
        }),
        resolveAirportId,
      ),
    ).toBeNull();
  });
});
