import {
  AlternateAirport,
  EmptyElement,
  FuelImpact as OfpFuelImpact,
  Impacts,
  OperationalFlightPlan,
} from '../../../../core/provider/simbrief/type/simbrief.types';
import { AirportIdResolver } from '../etops.model';
import {
  AlternateLeg,
  FuelImpact,
  FuelImpactKind,
  FuelPlan,
  StepClimb,
} from '../fuel-plan.model';
import { OfpMassUnit } from '../ofp.model';
import {
  readOfpInteger,
  readOfpMass,
  readOfpMassUnit,
  toOfpArray,
} from './ofp.mapper';

const FEET_PER_FLIGHT_LEVEL = 100;
const PREFIXED_WIND_COMPONENT = /^([MP])(\d+)$/;
const FLIGHT_LEVEL = /^\d+$/;

const IMPACTS: [keyof Impacts, FuelImpactKind][] = [
  ['minus_6000ft', FuelImpactKind.LevelMinus6000],
  ['minus_4000ft', FuelImpactKind.LevelMinus4000],
  ['minus_2000ft', FuelImpactKind.LevelMinus2000],
  ['plus_2000ft', FuelImpactKind.LevelPlus2000],
  ['plus_4000ft', FuelImpactKind.LevelPlus4000],
  ['plus_6000ft', FuelImpactKind.LevelPlus6000],
  ['higher_ci', FuelImpactKind.CostIndexHigher],
  ['lower_ci', FuelImpactKind.CostIndexLower],
  ['zfw_plus_1000', FuelImpactKind.ZeroFuelWeightPlus1000],
  ['zfw_minus_1000', FuelImpactKind.ZeroFuelWeightMinus1000],
];

function readText(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : null;
}

function flightLevelToFeet(value: unknown): number | null {
  const level = readOfpInteger(value);

  return level === null ? null : level * FEET_PER_FLIGHT_LEVEL;
}

function hasFigure(figures: (number | null)[]): boolean {
  return figures.some((figure) => figure !== null);
}

export function parseWindComponent(value: unknown): number | null {
  const text = readText(value)?.toUpperCase() ?? null;
  const prefixed = text === null ? null : PREFIXED_WIND_COMPONENT.exec(text);

  if (prefixed === null) {
    return readOfpInteger(value);
  }

  const speed = Number(prefixed[2]);

  return prefixed[1] === 'M' && speed > 0 ? -speed : speed;
}

export function parseStepClimbs(value: unknown): StepClimb[] {
  const text = readText(value);

  if (text === null) {
    return [];
  }

  const parts = text.split('/').map((part) => part.trim());
  const climbs: StepClimb[] = [];

  for (let index = 0; index + 1 < parts.length; index += 2) {
    const ident = parts[index];
    const level = parts[index + 1];

    if (ident.length === 0 || !FLIGHT_LEVEL.test(level)) {
      continue;
    }

    climbs.push({
      ident,
      altitude: Number(level) * FEET_PER_FLIGHT_LEVEL,
    });
  }

  return climbs;
}

function mapAlternateLeg(
  alternate: AlternateAirport | EmptyElement,
  ordinal: number,
  resolveAirportId: AirportIdResolver,
  unit: OfpMassUnit,
): AlternateLeg | null {
  const icaoCode = readText(alternate.icao_code);
  const airportId = icaoCode === null ? undefined : resolveAirportId(icaoCode);

  if (airportId === undefined) {
    return null;
  }

  return {
    airportId,
    ordinal,
    distanceNm: readOfpInteger(alternate.distance),
    airDistanceNm: readOfpInteger(alternate.air_distance),
    cruiseAltitude: readOfpInteger(alternate.cruise_altitude),
    timeSeconds: readOfpInteger(alternate.ete),
    burnKg: readOfpMass(alternate.burn, unit),
    averageWindComponent: parseWindComponent(alternate.avg_wind_comp),
  };
}

export function mapAlternateLegs(
  ofp: OperationalFlightPlan,
  resolveAirportId: AirportIdResolver,
): AlternateLeg[] {
  const unit = readOfpMassUnit(ofp);

  return toOfpArray(ofp.alternate)
    .map((alternate, index) =>
      mapAlternateLeg(alternate, index + 1, resolveAirportId, unit),
    )
    .filter((leg): leg is AlternateLeg => leg !== null);
}

function mapFuelImpact(
  kind: FuelImpactKind,
  impact: OfpFuelImpact | EmptyElement | undefined,
  unit: OfpMassUnit,
): FuelImpact | null {
  if (impact === undefined) {
    return null;
  }

  const mapped: FuelImpact = {
    kind,
    timeSeconds: readOfpInteger(impact.time_enroute),
    timeDifferenceSeconds: readOfpInteger(impact.time_difference),
    tripBurnKg: readOfpMass(impact.enroute_burn, unit),
    burnDifferenceKg: readOfpMass(impact.burn_difference, unit),
    rampFuelKg: readOfpMass(impact.ramp_fuel, unit),
    initialAltitude: flightLevelToFeet(impact.initial_fl),
    costIndex: readOfpInteger(impact.cost_index),
  };

  const computed = hasFigure([
    mapped.timeSeconds,
    mapped.timeDifferenceSeconds,
    mapped.tripBurnKg,
    mapped.burnDifferenceKg,
    mapped.rampFuelKg,
    mapped.initialAltitude,
    mapped.costIndex,
  ]);

  return computed ? mapped : null;
}

export function mapFuelImpacts(ofp: OperationalFlightPlan): FuelImpact[] {
  const unit = readOfpMassUnit(ofp);
  const impacts = ofp.impacts;

  if (impacts === undefined) {
    return [];
  }

  return IMPACTS.map(([key, kind]) =>
    mapFuelImpact(kind, impacts[key], unit),
  ).filter((impact): impact is FuelImpact => impact !== null);
}

function carriesFigures(plan: FuelPlan): boolean {
  return (
    hasFigure([
      plan.costIndex,
      plan.initialAltitude,
      plan.averageWindComponent,
      plan.routeDistanceNm,
      plan.airDistanceNm,
    ]) ||
    plan.stepClimbs.length > 0 ||
    plan.impacts.length > 0 ||
    plan.alternates.some((leg) =>
      hasFigure([
        leg.distanceNm,
        leg.airDistanceNm,
        leg.cruiseAltitude,
        leg.timeSeconds,
        leg.burnKg,
        leg.averageWindComponent,
      ]),
    )
  );
}

export function mapFuelPlan(
  ofp: OperationalFlightPlan,
  resolveAirportId: AirportIdResolver,
): FuelPlan | null {
  const general = ofp.general;
  const plan: FuelPlan = {
    costIndex: readOfpInteger(general?.costindex),
    initialAltitude: readOfpInteger(general?.initial_altitude),
    stepClimbs: parseStepClimbs(general?.stepclimb_string),
    averageWindComponent: parseWindComponent(general?.avg_wind_comp),
    routeDistanceNm: readOfpInteger(general?.route_distance),
    airDistanceNm: readOfpInteger(general?.air_distance),
    alternates: mapAlternateLegs(ofp, resolveAirportId),
    impacts: mapFuelImpacts(ofp),
  };

  return carriesFigures(plan) ? plan : null;
}
