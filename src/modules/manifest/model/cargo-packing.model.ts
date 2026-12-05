import { BaggagePlan, BaggageSource } from './baggage.model';
import {
  CargoDeck,
  HoldCompartment,
  HoldPosition,
  LoadingPosition,
} from './hold-layout.model';
import { ColdChainAssessment } from './cold-chain.model';
import { JourneyContext, ShipmentJourney } from './shipment-journey.model';
import { OccupiedPositions } from './aggregate/occupied-positions.aggregate';
import { OfferedCommodity } from './commodity-selection.model';
import { SpecialHandlingCode, TemperatureRegime } from './commodity.model';
import { UldType } from './uld.model';

export enum LoadUnitKind {
  Uld = 'uld',
  BulkLot = 'bulk_lot',
}

export enum LoadContentClass {
  Cargo = 'cargo',
  Baggage = 'baggage',
  Mail = 'mail',
}

export const BAGS_PER_CUBIC_METRE = 10;

export const MIN_UNIT_PAYLOAD_KG = 200;

export const MIN_BULK_LOT_KG = 50;

export const SEALED_UNIT_CHANCE = 0.35;

export type PlannedShipment = {
  commodityId: string;
  description: string;
  pieces: number;
  grossKg: number;
  volumeM3: number;
  journey: ShipmentJourney;
  coldChain: ColdChainAssessment | null;
};

export type ColdChainContext = {
  buildUpHours: number;
  flightHours: number;
  ambientC: number | null;
};

export type PlannedUnit = {
  kind: LoadUnitKind;
  uldType: UldType | null;
  loadingPosition: LoadingPosition | null;
  compartment: number | null;
  deck: CargoDeck | null;
  tareKg: number;
  grossKg: number;
  volumeM3: number;
  beyondDestination: string | null;
  sealed: boolean;
  contentClass: LoadContentClass;
  bagCount: number | null;
  priority: boolean;
  baggageSource: BaggageSource | null;
  shipments: PlannedShipment[];
};

export type PlacementSlot = {
  deck: CargoDeck;
  compartment: HoldCompartment;
  position: HoldPosition;
};

export type LooseSlot = {
  deck: CargoDeck;
  compartment: HoldCompartment;
};

export type CompartmentUsage = {
  weightKg: number;
  volumeM3: number;
};

export const MAX_DANGEROUS_GOODS_PER_FLIGHT = 2;

export type DangerousGoodsBudget = { left: number };

export type CargoLoadRequest = {
  targetKg: number;
  offered: OfferedCommodity[];
  slots: PlacementSlot[];
  looseSlots: LooseSlot[];
  journey: JourneyContext;
  coldChain: ColdChainContext;
  random: () => number;
  occupied?: OccupiedPositions;
  compartmentLoad?: Map<number, CompartmentUsage>;
  compartmentShc?: Map<number, SpecialHandlingCode[]>;
  compartmentRegimes?: Map<number, TemperatureRegime[]>;
  dangerousGoodsCeiling?: number | null;
  dangerousGoodsAboard?: number;
};

export type BaggagePlacementRequest = {
  plan: BaggagePlan;
  slots: PlacementSlot[];
  looseSlots: LooseSlot[];
  occupied: OccupiedPositions;
  compartmentLoad: Map<number, CompartmentUsage>;
};
