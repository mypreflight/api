import {
  CabinCapacityExceededError,
  UnknownCabinError,
} from '../error/manifest.error';

export function assertBreakdownFitsCabins(
  cabinSizes: Record<string, number>,
  breakdown: Record<string, number>,
): void {
  for (const [cabin, count] of Object.entries(breakdown)) {
    if (!Object.prototype.hasOwnProperty.call(cabinSizes, cabin)) {
      throw new UnknownCabinError(cabin);
    }

    if (count > cabinSizes[cabin]) {
      throw new CabinCapacityExceededError(cabin, count, cabinSizes[cabin]);
    }
  }
}
