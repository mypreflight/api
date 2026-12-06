import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import { OfpMassUnit } from '../ofp.model';

const KILOGRAMS_PER_POUND = 0.45359237;

export function readOfpMassUnit(ofp: OperationalFlightPlan): OfpMassUnit {
  return ofp.params?.units === OfpMassUnit.Pounds
    ? OfpMassUnit.Pounds
    : OfpMassUnit.Kilograms;
}

export function toKilograms(value: number, unit: OfpMassUnit): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return unit === OfpMassUnit.Pounds
    ? Math.round(value * KILOGRAMS_PER_POUND)
    : Math.round(value);
}

export function readOfpNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

export function readOfpInteger(value: unknown): number | null {
  const number = readOfpNumber(value);

  return number === null ? null : Math.round(number);
}

export function readOfpMass(value: unknown, unit: OfpMassUnit): number | null {
  const mass = readOfpNumber(value);

  return mass === null ? null : toKilograms(mass, unit);
}

export function toTons(value: number, unit: OfpMassUnit): number {
  return toKilograms(value, unit) / 1000;
}

export function toOfpArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) {
    return [];
  }

  return Array.isArray(value) ? value : [value];
}
