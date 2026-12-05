import { HoldCompartment } from '../hold-layout.model';
import { Commodity, SpecialHandlingCode } from '../commodity.model';
import { SEGREGATION_PAIRS, SegregationPair } from '../segregation.model';

export function conflictingPairs(
  one: SpecialHandlingCode[],
  other: SpecialHandlingCode[],
): SegregationPair[] {
  const found = new Map<string, SegregationPair>();

  for (const [left, right] of SEGREGATION_PAIRS) {
    if (one.includes(left) && other.includes(right)) {
      remember(found, left, right);
    }

    if (one.includes(right) && other.includes(left)) {
      remember(found, right, left);
    }
  }

  return [...found.values()];
}

export function conflictingPairsWithin(
  codes: SpecialHandlingCode[],
): SegregationPair[] {
  const carried = [...new Set(codes)];
  const found = new Map<string, SegregationPair>();

  for (const [left, right] of SEGREGATION_PAIRS) {
    if (left !== right && carried.includes(left) && carried.includes(right)) {
      remember(found, left, right);
    }
  }

  return [...found.values()];
}

function remember(
  found: Map<string, SegregationPair>,
  one: SpecialHandlingCode,
  other: SpecialHandlingCode,
): void {
  const key = [one, other].sort().join('|');

  if (!found.has(key)) {
    found.set(key, [one, other]);
  }
}

export function conflicts(
  one: SpecialHandlingCode[],
  other: SpecialHandlingCode[],
): boolean {
  return conflictingPairs(one, other).length > 0;
}

export function mayJoinCompartment(
  candidate: SpecialHandlingCode[],
  alreadyLoaded: SpecialHandlingCode[],
): boolean {
  return !conflicts(candidate, alreadyLoaded);
}

export function compartmentAccepts(
  commodity: Commodity,
  compartment: HoldCompartment,
): boolean {
  if (commodity.compartment.requiresHeated && !compartment.heated) {
    return false;
  }

  return !(commodity.compartment.requiresVentilated && !compartment.ventilated);
}

export function canShareUnit(one: Commodity, other: Commodity): boolean {
  if (one.id === other.id) {
    return true;
  }

  if (one.dangerousGoods || other.dangerousGoods) {
    return false;
  }

  if (conflicts(one.shc, other.shc)) {
    return false;
  }

  return one.temperature?.regime === other.temperature?.regime;
}
