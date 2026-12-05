import { HoldVariant } from '../hold-layout.model';
import { defaultVariantOf, findVariant } from './hold-layout.mapper';
import { findHoldLayoutByType } from '../../data/cargo-holds';

export function resolveHoldVariant(
  airframeType: string,
  assignedVariant: string | null,
): HoldVariant | null {
  const layout = findHoldLayoutByType(airframeType);

  if (!layout) {
    return null;
  }

  if (!assignedVariant) {
    return defaultVariantOf(layout);
  }

  return findVariant(layout, assignedVariant) ?? defaultVariantOf(layout);
}
