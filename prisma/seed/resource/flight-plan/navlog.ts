import {
  AAL4912_FIXES,
  DLH82_ATC_ROUTE,
  DLH82_FIXES,
  DLH82_ROUTE,
  SeededRouteFix,
} from '../planned-routes.seed';
import { DLH82_FUEL_PLAN, SeededFuelPlan } from './fuel-plan';

export type Navlog = {
  route: string;
  atcRoute: string;
  cruiseLevel: number;
  fixes: SeededRouteFix[];
  fuelPlan: SeededFuelPlan | null;
};

const EASTBOUND_TIME_FACTOR = 0.88;
const EASTBOUND_TAKEOFF_FUEL = 47_100;
const EASTBOUND_TRIP_FUEL = 39_800;
const EASTBOUND_CONTINGENCY = 2_000;
const PROCEDURE = /^[A-Z]{3,5}\d[A-Z]?$/;

const REVERSED_STAGE: Record<string, string> = {
  CLB: 'DSC',
  DSC: 'CLB',
  DES: 'CLB',
  CRZ: 'CRZ',
};

const REVERSED_IDENT: Record<string, string> = {
  TOC: 'TOD',
  TOD: 'TOC',
};

function reverseHeading(heading: number | null): number | null {
  return heading === null ? null : (heading + 180) % 360;
}

function scaled(value: number | null, factor: number): number | null {
  return value === null ? null : Math.round(value * factor);
}

function reverseFixes(fixes: SeededRouteFix[]): SeededRouteFix[] {
  const last = fixes[fixes.length - 1];
  const totalSeconds = last.elapsedSeconds;
  const totalUsed = last.fuelUsed ?? 0;
  const fuelFactor = totalUsed > 0 ? EASTBOUND_TRIP_FUEL / totalUsed : 1;

  return [...fixes].reverse().map((fix, index) => {
    const leg = fixes[fixes.length - index];
    const airway = leg?.viaAirway ?? null;
    const used =
      index === 0
        ? null
        : Math.round((totalUsed - (fix.fuelUsed ?? 0)) * fuelFactor);
    const onBoard = used === null ? null : EASTBOUND_TAKEOFF_FUEL - used;

    return {
      ...fix,
      ident: REVERSED_IDENT[fix.ident] ?? fix.ident,
      elapsedSeconds: Math.round(
        (totalSeconds - fix.elapsedSeconds) * EASTBOUND_TIME_FACTOR,
      ),
      distanceNm: leg?.distanceNm ?? 0,
      trackTrue: reverseHeading(leg?.trackTrue ?? null),
      trackMag: reverseHeading(leg?.trackMag ?? null),
      viaAirway: airway !== null && PROCEDURE.test(airway) ? null : airway,
      stage: REVERSED_STAGE[leg?.stage ?? fix.stage] ?? fix.stage,
      fuelFlow: scaled(
        leg?.fuelFlow ?? null,
        fuelFactor / EASTBOUND_TIME_FACTOR,
      ),
      fuelLeg: scaled(leg?.fuelLeg ?? null, fuelFactor),
      fuelUsed: used,
      fuelPlannedOnBoard: onBoard,
      fuelMinimumOnBoard:
        onBoard === null ? null : onBoard - EASTBOUND_CONTINGENCY,
    };
  });
}

function reverseRoute(route: string): string {
  const tokens = route.split(' ');
  const inner = tokens.filter(
    (token, index) =>
      !(PROCEDURE.test(token) && (index === 0 || index === tokens.length - 1)),
  );

  return inner.reverse().join(' ');
}

export const BOSTON_PHILADELPHIA: Navlog = {
  route: 'PUT DCT HFD DCT CMK DCT SAX DCT ARD',
  atcRoute: 'N0451F330 PUT DCT HFD DCT CMK DCT SAX DCT ARD',
  cruiseLevel: 33000,
  fixes: AAL4912_FIXES,
  fuelPlan: null,
};

export const FRANKFURT_NEW_YORK: Navlog = {
  route: DLH82_ROUTE,
  atcRoute: DLH82_ATC_ROUTE,
  cruiseLevel: 36000,
  fixes: DLH82_FIXES,
  fuelPlan: DLH82_FUEL_PLAN,
};

const EASTBOUND_ROUTE = reverseRoute(DLH82_ROUTE);

export const NEW_YORK_FRANKFURT: Navlog = {
  route: EASTBOUND_ROUTE,
  atcRoute: `N0482F370 ${EASTBOUND_ROUTE}`,
  cruiseLevel: 37000,
  fixes: reverseFixes(DLH82_FIXES),
  fuelPlan: null,
};
