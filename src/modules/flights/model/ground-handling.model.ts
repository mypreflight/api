import { GroundServiceSource } from '../../../core/domain/events/dto/flight.events';

export { GroundServiceSource };

export enum GroundHandlingService {
  Boarding = 'boarding',
  Deboarding = 'deboarding',
}

export enum GroundHandlingState {
  Requested = 'requested',
  Performing = 'performing',
  Completed = 'completed',
  Bypassed = 'bypassed',
}

export type Count = {
  done: number;
  total: number;
};

export type HoldReading = Count & {
  hold: string;
  unit: string;
  trip: number | null;
  trips: number | null;
};

export type GroundHandlingReport = {
  state: GroundHandlingState;
  passengers: Count | null;
  bagsPercent: number | null;
  holds: HoldReading[];
};

export type ProgressAnchor = {
  done: number;
  at: Date;
};

export type PassengerProgress = Count & {
  anchor: ProgressAnchor | null;
};

export type HoldProgress = HoldReading & {
  anchor: ProgressAnchor | null;
};

export type GroundHandlingSnapshot = {
  flightId: string;
  service: GroundHandlingService;
  state: GroundHandlingState;
  startedAt: Date;
  lastSeenAt: Date;
  completedAt: Date | null;
  passengers: PassengerProgress | null;
  bagsPercent: number | null;
  holds: HoldProgress[];
};

export type GroundHandlingEstimate = {
  passengers: Date | null;
  holds: (Date | null)[];
  completion: Date | null;
};
