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

export function capPassengersAtSeatCapacity(
  loadsheet: Loadsheet,
  totalSeats: number | null,
): Loadsheet {
  if (totalSeats === null || loadsheet.passengers <= totalSeats) {
    return loadsheet;
  }

  const offloadedTons =
    ((loadsheet.passengers - totalSeats) * plannedPassengerMass(loadsheet)) /
    1000;

  return {
    ...loadsheet,
    passengers: totalSeats,
    passengersByCabin: null,
    payload: roundToTons(loadsheet.payload - offloadedTons),
    zeroFuelWeight: roundToTons(loadsheet.zeroFuelWeight - offloadedTons),
  };
}

export function regeneratedLoadsheet(
  current: Loadsheet,
  capacity: CabinCapacity | null,
): Loadsheet {
  const capped = capPassengersAtSeatCapacity(
    current,
    capacity?.totalSeats ?? null,
  );
  const split = capped.passengersByCabin;

  if (!capacity || !split || breakdownFitsCabins(capacity.cabinSizes, split)) {
    return capped;
  }

  return { ...capped, passengersByCabin: null };
}
