import { AircraftHoldLayout } from '../hold-layout.model';
import {
  HoldLayoutNotFoundError,
  HoldVariantNotFoundError,
} from '../error/cargo.error';
import { findHoldLayoutByType } from '../../data/cargo-holds';
import { findVariant } from '../mapper/hold-layout.mapper';

export function assertHoldVariantOffered(
  airframeType: string,
  variant: string,
): AircraftHoldLayout {
  const layout = findHoldLayoutByType(airframeType);

  if (!layout) {
    throw new HoldLayoutNotFoundError(airframeType);
  }

  if (!findVariant(layout, variant)) {
    throw new HoldVariantNotFoundError(airframeType, variant);
  }

  return layout;
}
