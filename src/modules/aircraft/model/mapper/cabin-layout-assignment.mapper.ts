import { AircraftCabinLayout, AssignedLayout } from '../cabin-layout.model';

export function toAircraftCabinLayout(
  layout: AssignedLayout | null,
  operatorIataCode: string | null,
  airframeIataType: string | null,
): AircraftCabinLayout | null {
  if (!layout) {
    return null;
  }

  return {
    id: layout.id,
    airlineIata: layout.airlineIata,
    aircraftIata: layout.aircraftIata,
    variant: layout.variant,
    revision: layout.versions[0]?.revision ?? null,
    retired: layout.retiredAt !== null,
    mismatched:
      layout.airlineIata !== operatorIataCode ||
      layout.aircraftIata !== airframeIataType,
  };
}
