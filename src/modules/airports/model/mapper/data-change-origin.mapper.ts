import {
  AirportDataChangeKind,
  DataChangeOrigin,
} from '../airport-data-change.model';

export function editedBy(userId: string): DataChangeOrigin {
  return { kind: AirportDataChangeKind.Edited, changedById: userId };
}
