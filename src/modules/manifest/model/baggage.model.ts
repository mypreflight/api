export enum HaulTier {
  Domestic = 'domestic',
  Regional = 'regional',
  Intercontinental = 'intercontinental',
}

export enum BaggageSource {
  Reconciled = 'reconciled',
  Derived = 'derived',
}

export const STANDARD_ADULT_KG = 84;

export const DOMESTIC_LIMIT_KM = 1000;

export const REGIONAL_LIMIT_KM = 4000;

export const DERIVED_BAGS_PER_PASSENGER = 0.7;

export const MIN_PLAUSIBLE_BAGGAGE_PER_PASSENGER_KG = 4;

export const MAX_PLAUSIBLE_BAGGAGE_PER_PASSENGER_KG = 40;

export type BaggagePlanInput = {
  payloadTons: number;
  passengers: number;
  cargoTons: number;
  distanceKm: number;
  passengersByCabin?: Record<string, number> | null;
};

export type BaggagePlan = {
  source: BaggageSource;
  weightKg: number;
  bagCount: number;
  bagMassKg: number;
  priorityBagCount: number;
};
