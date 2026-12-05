import { AircraftHoldLayout, HoldVariant } from '../model/hold-layout.model';
import { expandCompartment } from '../model/mapper/hold-position.mapper';
import { SourceHoldLayout, SourceVariant } from '../model/hold-layout.model';
import holdLayoutData from './cargo-holds.data.json';

export const HOLD_LAYOUT_SOURCE = holdLayoutData as SourceHoldLayout[];

function expandVariant(variant: SourceVariant): HoldVariant {
  return {
    id: variant.id,
    isDefault: variant.isDefault,
    decks: variant.decks.map((deck) => ({
      deck: deck.deck,
      compartments: deck.compartments.map((compartment) =>
        expandCompartment(compartment, deck.deck),
      ),
    })),
  };
}

export const AIRCRAFT_HOLD_LAYOUTS: readonly AircraftHoldLayout[] =
  HOLD_LAYOUT_SOURCE.map((layout) => ({
    type: layout.type,
    variants: layout.variants.map(expandVariant),
  }));

export function findHoldLayoutByType(
  type: string,
): AircraftHoldLayout | undefined {
  return AIRCRAFT_HOLD_LAYOUTS.find((layout) => layout.type === type);
}
