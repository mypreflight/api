import { LoadingPosition } from './hold-layout.model';
import { OffloadPriority } from './commodity.model';

export enum OffloadReason {
  PayloadRestriction = 'payload_restriction',
  SpaceRestriction = 'space_restriction',
}

export type ReconcilableShipment = {
  id: string;
  grossKg: number;
  offloadPriority: OffloadPriority;
};

export type ReconcilableUnit = {
  id: string;
  tareKg: number;
  loadingPosition: LoadingPosition | null;
  shipments: ReconcilableShipment[];
};

export type CargoOffload = {
  shipmentId: string;
  unitId: string;
  reason: OffloadReason;
  offloadedFromPosition: LoadingPosition | null;
};

export type CargoReconciliationPlan = {
  offloads: CargoOffload[];
  emptiedUnitIds: string[];
  addKg: number;
};
