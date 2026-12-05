import { TemperatureRegime, TemperatureSolution } from './commodity.model';

export enum ColdChainRisk {
  Low = 'low',
  Elevated = 'elevated',
  High = 'high',
}

export const CRITICAL_AMBIENT_C = 30;

export const LONG_CONNECTION_HOURS = 8;

export const ACTIVE_ENDURANCE_HOURS = 100;

export type ColdChainExposure = {
  buildUpHours: number;
  flightHours: number;
  connectionHours: number | null;
  onwardFlightHours: number | null;
  ambientC: number | null;
};

export enum ColdChainReasonKind {
  EnduranceExceeded = 'endurance_exceeded',
  HotTransfer = 'hot_transfer',
  LongConnection = 'long_connection',
  ThinMargin = 'thin_margin',
  WithinMargin = 'within_margin',
}

export type ColdChainReason =
  | { kind: ColdChainReasonKind.EnduranceExceeded }
  | { kind: ColdChainReasonKind.HotTransfer; ambientC: number }
  | { kind: ColdChainReasonKind.LongConnection; connectionHours: number }
  | { kind: ColdChainReasonKind.ThinMargin }
  | { kind: ColdChainReasonKind.WithinMargin };

export const RISK_BY_REASON: Record<ColdChainReasonKind, ColdChainRisk> = {
  [ColdChainReasonKind.EnduranceExceeded]: ColdChainRisk.High,
  [ColdChainReasonKind.HotTransfer]: ColdChainRisk.High,
  [ColdChainReasonKind.LongConnection]: ColdChainRisk.High,
  [ColdChainReasonKind.ThinMargin]: ColdChainRisk.Elevated,
  [ColdChainReasonKind.WithinMargin]: ColdChainRisk.Low,
};

export type ColdChainAssessment = {
  regime: TemperatureRegime;
  minC: number;
  maxC: number;
  solution: TemperatureSolution;
  setPointC: number | null;
  enduranceHours: number;
  exposureHours: number;
  marginHours: number;
  risk: ColdChainRisk;
  reason: ColdChainReason;
};

export type DryIceRefrigerant = {
  pieces: number;
  kgPerPiece: number | null;
};
