import {
  AircraftHoldLayout,
  HoldCompartment,
  HoldPosition,
  HoldVariant,
  LoadingPosition,
} from '../hold-layout.model';

export function findVariant(
  layout: AircraftHoldLayout,
  id: string,
): HoldVariant | undefined {
  return layout.variants.find((variant) => variant.id === id);
}

export function defaultVariantOf(layout: AircraftHoldLayout): HoldVariant {
  return layout.variants.find((variant) => variant.isDefault)!;
}

export function compartmentsOf(variant: HoldVariant): HoldCompartment[] {
  return variant.decks.flatMap((deck) => deck.compartments);
}

export function samePosition(
  one: LoadingPosition,
  other: LoadingPosition,
): boolean {
  return (
    one.deck === other.deck &&
    one.compartment === other.compartment &&
    one.row === other.row &&
    one.side === other.side
  );
}

export function loadingPositionOf({
  deck,
  compartment,
  row,
  side,
}: LoadingPosition): LoadingPosition {
  return { deck, compartment, row, side };
}

export function positionsOf(variant: HoldVariant): HoldPosition[] {
  return compartmentsOf(variant).flatMap(
    (compartment) => compartment.positions,
  );
}
