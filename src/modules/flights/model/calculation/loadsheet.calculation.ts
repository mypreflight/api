import { Loadsheet } from '../loadsheet.model';
import { STANDARD_ADULT_KG } from '../../../manifest/model/baggage.model';
import { roundTo } from '../../../../core/utils/number';
import { CabinCapacity } from '../../../cabin-layouts/model/cabin-capacity.model';
import { breakdownFitsCabins } from '../../../manifest/model/policy/manifest.policy';

export function roundToTons(value: number): number {
  return roundTo(value, 3);
}

export function plannedPassengerMass(loadsheet: Loadsheet): number {
  return loadsheet.passengerMass ?? STANDARD_ADULT_KG;
}

export function withPlannedPassengerMass(
  loadsheet: Loadsheet,
  mass: number | null | undefined,
): Loadsheet {
  const planned: Loadsheet = { ...loadsheet };

  if (mass === null || mass === undefined) {
    delete planned.passengerMass;
  } else {
    planned.passengerMass = mass;
  }

  return planned;
}

export function exceedsSeats(
  passengers: number,
  totalSeats: number | null,
): totalSeats is number {
  return totalSeats !== null && passengers > totalSeats;
}

export function seatPassengersKeepingWeights(
  loadsheet: Loadsheet,
  totalSeats: number | null,
): Loadsheet {
  if (!exceedsSeats(loadsheet.passengers, totalSeats)) {
    return loadsheet;
  }

  return { ...loadsheet, passengers: totalSeats, passengersByCabin: null };
}

export function seatedInCabin(
  loadsheet: Loadsheet,
  capacity: CabinCapacity | null,
): Loadsheet {
  if (!capacity) {
    return loadsheet;
  }

  const seated = seatPassengersKeepingWeights(loadsheet, capacity.totalSeats);
  const split = seated.passengersByCabin;

  if (!split || breakdownFitsCabins(capacity.cabinSizes, split)) {
    return seated;
  }

  return { ...seated, passengersByCabin: null };
}
