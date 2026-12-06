import { FuelImpactKind } from '../../../client/client';

export type SeededAlternateLeg = {
  distanceNm: number;
  airDistanceNm: number;
  cruiseAltitude: number;
  timeSeconds: number;
  burnKg: number;
  averageWindComponent: number;
};

export type SeededFuelImpact = {
  kind: FuelImpactKind;
  timeSeconds: number;
  timeDifferenceSeconds: number;
  tripBurnKg: number;
  burnDifferenceKg: number;
  rampFuelKg: number;
  initialAltitude: number;
  costIndex: number;
};

export type SeededFuelPlan = {
  costIndex: number;
  initialAltitude: number;
  stepClimbs: { ident: string; altitude: number }[];
  averageWindComponent: number;
  routeDistanceNm: number;
  airDistanceNm: number;
  alternateLegs: Record<string, SeededAlternateLeg>;
  impacts: SeededFuelImpact[];
};

export const DLH82_FUEL_PLAN: SeededFuelPlan = {
  costIndex: 30,
  initialAltitude: 36000,
  stepClimbs: [
    { ident: 'EDDF', altitude: 36000 },
    { ident: 'MALOT', altitude: 37000 },
    { ident: 'TUDEP', altitude: 40000 },
  ],
  averageWindComponent: -43,
  routeDistanceNm: 3421,
  airDistanceNm: 3779,
  alternateLegs: {
    KBOS: {
      distanceNm: 187,
      airDistanceNm: 183,
      cruiseAltitude: 30000,
      timeSeconds: 2010,
      burnKg: 3546,
      averageWindComponent: 10,
    },
    KPHL: {
      distanceNm: 100,
      airDistanceNm: 104,
      cruiseAltitude: 16000,
      timeSeconds: 1523,
      burnKg: 2280,
      averageWindComponent: -15,
    },
  },
  impacts: [
    {
      kind: 'level_minus_6000',
      timeSeconds: 29582,
      timeDifferenceSeconds: -96,
      tripBurnKg: 43796,
      burnDifferenceKg: 1026,
      rampFuelKg: 52712,
      initialAltitude: 30000,
      costIndex: 30,
    },
    {
      kind: 'level_minus_4000',
      timeSeconds: 29614,
      timeDifferenceSeconds: -64,
      tripBurnKg: 43369,
      burnDifferenceKg: 599,
      rampFuelKg: 52272,
      initialAltitude: 32000,
      costIndex: 30,
    },
    {
      kind: 'level_minus_2000',
      timeSeconds: 29647,
      timeDifferenceSeconds: -31,
      tripBurnKg: 43027,
      burnDifferenceKg: 257,
      rampFuelKg: 51920,
      initialAltitude: 34000,
      costIndex: 30,
    },
    {
      kind: 'level_plus_2000',
      timeSeconds: 29705,
      timeDifferenceSeconds: 27,
      tripBurnKg: 42599,
      burnDifferenceKg: -171,
      rampFuelKg: 51479,
      initialAltitude: 38000,
      costIndex: 30,
    },
    {
      kind: 'cost_index_higher',
      timeSeconds: 29441,
      timeDifferenceSeconds: -237,
      tripBurnKg: 43283,
      burnDifferenceKg: 513,
      rampFuelKg: 52183,
      initialAltitude: 36000,
      costIndex: 100,
    },
    {
      kind: 'cost_index_lower',
      timeSeconds: 30123,
      timeDifferenceSeconds: 445,
      tripBurnKg: 41915,
      burnDifferenceKg: -855,
      rampFuelKg: 50774,
      initialAltitude: 36000,
      costIndex: 0,
    },
    {
      kind: 'zero_fuel_weight_plus_1000',
      timeSeconds: 29690,
      timeDifferenceSeconds: 12,
      tripBurnKg: 43059,
      burnDifferenceKg: 289,
      rampFuelKg: 51953,
      initialAltitude: 36000,
      costIndex: 30,
    },
    {
      kind: 'zero_fuel_weight_minus_1000',
      timeSeconds: 29667,
      timeDifferenceSeconds: -11,
      tripBurnKg: 42498,
      burnDifferenceKg: -272,
      rampFuelKg: 51375,
      initialAltitude: 36000,
      costIndex: 30,
    },
  ],
};
