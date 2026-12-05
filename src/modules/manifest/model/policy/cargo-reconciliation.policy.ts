import { OffloadPriority } from '../commodity.model';
import { ReconcilableShipment } from '../cargo-reconciliation.model';

export function mayBeOffloaded(shipment: ReconcilableShipment): boolean {
  return shipment.offloadPriority !== OffloadPriority.Never;
}
