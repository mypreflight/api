import {
  MyAircraftHistoryEntry,
  MyAircraftHistoryLeg,
} from '../my-aircraft-history.model';

export function groupLegsByAircraft(
  legs: MyAircraftHistoryLeg[],
): MyAircraftHistoryEntry[] {
  const entries = new Map<string, MyAircraftHistoryEntry>();

  for (const leg of legs) {
    const entry = entries.get(leg.aircraft.id);

    if (entry) {
      entry.flights.push(leg.flight);
    } else {
      entries.set(leg.aircraft.id, {
        ...leg.aircraft,
        operator: leg.operator,
        flights: [leg.flight],
      });
    }
  }

  return [...entries.values()];
}
