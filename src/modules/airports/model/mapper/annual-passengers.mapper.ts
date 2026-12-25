import { Airport } from 'prisma/client/client';
import { AnnualPassengers } from '../airport.model';

export type AnnualPassengersRow = Pick<
  Airport,
  'annualPassengers' | 'annualPassengersYear' | 'annualPassengersSource'
>;

/** A count says nothing without its year and source, so all three or null. */
export function toAnnualPassengers({
  annualPassengers: count,
  annualPassengersYear: year,
  annualPassengersSource: source,
}: AnnualPassengersRow): AnnualPassengers | null {
  return count === null || year === null || source === null
    ? null
    : { count, year, source };
}

/** Left out of a request leaves the row alone; null clears all three. */
export function toAnnualPassengersRow(
  passengers: AnnualPassengers | null | undefined,
): Partial<AnnualPassengersRow> {
  if (passengers === undefined) {
    return {};
  }

  return {
    annualPassengers: passengers?.count ?? null,
    annualPassengersYear: passengers?.year ?? null,
    annualPassengersSource: passengers?.source ?? null,
  };
}
