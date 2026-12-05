import { HoldVariant } from '../hold-layout.model';
import { compartmentsOf } from '../mapper/hold-layout.mapper';
import {
  HoldCapacity,
  MAX_PLAUSIBLE_DENSITY_KG_M3,
} from '../hold-capacity.model';

export function capacityOf(variant: HoldVariant): HoldCapacity {
  const compartments = compartmentsOf(variant);

  return {
    weightKg: compartments.reduce(
      (sum, compartment) => sum + compartment.maxWeightKg,
      0,
    ),
    volumeM3: Math.round(
      compartments.reduce((sum, compartment) => sum + compartment.volumeM3, 0),
    ),
  };
}

export function maxWeightByVolume(capacity: HoldCapacity): number {
  return Math.round(capacity.volumeM3 * MAX_PLAUSIBLE_DENSITY_KG_M3);
}
