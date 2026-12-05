import { AWB_PATTERN } from '../awb.model';
import { checkDigitOf, serialOf } from '../calculation/awb.calculation';

export function isWellFormedAwb(awb: string): boolean {
  if (!AWB_PATTERN.test(awb)) {
    return false;
  }

  const stated = Number(awb.slice(-1));

  return checkDigitOf(serialOf(awb)) === stated;
}
