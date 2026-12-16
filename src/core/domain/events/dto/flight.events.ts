import { DomainEvent } from './event';
import { InputJsonValue } from '../../../../../prisma/client/internal/prismaNamespace';

export enum FlightEventScope {
  System = 'system',
  Operations = 'operations',
  User = 'user',
}

export enum GroundServiceSource {
  Manual = 'manual',
  Override = 'override',
  Gsx = 'gsx',
}

export enum TurnaroundService {
  Refueling = 'refueling',
  Catering = 'catering',
  Jetway = 'jetway',
  Stairs = 'stairs',
  Gpu = 'gpu',
  Deicing = 'deicing',
  Water = 'water',
  Lavatory = 'lavatory',
  Cleaning = 'cleaning',
  Pushback = 'pushback',
}

export enum TurnaroundServiceState {
  Requested = 'requested',
  Performing = 'performing',
  Completed = 'completed',
  Bypassed = 'bypassed',
}

export enum FlightEventType {
  FlightWasCreated = 'flight.created',
  PlanAirportsWereCreated = 'flight.plan-airports-created',
  PreliminaryLoadsheetWasUpdated = 'flight.preliminary-loadsheet-updated',
  PassengerManifestWasRegenerated = 'flight.passenger-manifest-regenerated',
  ScheduledTimesheetWasUpdated = 'flight.scheduled-timesheet-updated',
  PredictedTimesheetWasUpdated = 'flight.predicted-timesheet-updated',
  EstimatedTimesheetWasUpdated = 'flight.estimated-timesheet-updated',
  FlightPlanRevisionWasFound = 'flight.plan-revision-found',
  FlightPlanRevisionWasAccepted = 'flight.plan-revision-accepted',
  FlightPlanRevisionWasRejected = 'flight.plan-revision-rejected',
  DepartureParkingPositionWasChanged = 'flight.departure-parking-position-changed',
  DepartureRunwayWasChanged = 'flight.departure-runway-changed',
  ArrivalParkingPositionWasChanged = 'flight.arrival-parking-position-changed',
  ArrivalRunwayWasChanged = 'flight.arrival-runway-changed',
  AtcCallsignWasChanged = 'flight.atc-callsign-changed',
  FlightWasReleased = 'flight.released',
  PilotCheckedIn = 'flight.pilot-checked-in',
  BoardingWasStarted = 'flight.boarding-started',
  BoardingWasFinished = 'flight.boarding-finished',
  OffBlockWasReported = 'flight.off-block-reported',
  TakeoffWasReported = 'flight.takeoff-reported',
  ArrivalWasReported = 'flight.arrival-reported',
  OnBlockWasReported = 'flight.on-block-reported',
  OffboardingWasStarted = 'flight.offboarding-started',
  OffboardingWasFinished = 'flight.offboarding-finished',
  TurnaroundServiceWasChanged = 'flight.turnaround-service-changed',
  FlightWasClosed = 'flight.closed',
  FlightWasCancelled = 'flight.cancelled',
  ReplacementFlightWasScheduled = 'flight.replacement-scheduled',
  FlightTrackWasSaved = 'flight.track-saved',
  LivePositionReceived = 'flight.live-position-received',
  FlightPathWasUpdated = 'flight.path-updated',
  EmergencyWasDeclared = 'flight.emergency-declared',
  EmergencyWasUpdated = 'flight.emergency-updated',
  EmergencyWasResolved = 'flight.emergency-resolved',
  DiversionWasReported = 'flight.diversion-reported',
  DiversionWasUpdated = 'flight.diversion-updated',
  DelayRequestWasCreated = 'flight.delay-request-created',
  DelayReportWasFiled = 'flight.delay-report-filed',
  DelayReportWasAccepted = 'flight.delay-report-accepted',
  DelayReportWasRejected = 'flight.delay-report-rejected',
}

export type FlightEventPayload = {
  flightId: string;
  scope: FlightEventScope;
  actorId: string | null;
  payload?: InputJsonValue;
};

export type AircraftFlightEventPayload = FlightEventPayload & {
  aircraftId: string;
};

export type AircraftLandedEventPayload = AircraftFlightEventPayload & {
  landingAirportId: string;
};

export type OnBlockReportedEventPayload = AircraftLandedEventPayload & {
  airportIds: string[];
};

export type FlightClosedEventPayload = AircraftFlightEventPayload & {
  closedBeforeOnBlock?: {
    landingAirportId: string;
    airportIds: string[];
  };
};

export type PilotCheckedInEventPayload = AircraftFlightEventPayload & {
  airportIds: string[];
};

export type FlightCancelledEventPayload = AircraftFlightEventPayload & {
  captainId: string | null;
  airportIds: string[];
  statusAtCancellation: string;
  replacementFlightId: string | null;
  payload: { automaticallyCancelled: boolean };
};

export type ReplacementScheduledEventPayload = AircraftFlightEventPayload & {
  payload: { cancelledFlightId: string };
};

export type TakeoffReportedEventPayload = FlightEventPayload & {
  payload: { automaticallyDetected: boolean };
};

export type OffBlockReportedEventPayload = AircraftFlightEventPayload & {
  payload: { automaticallyDetected: boolean };
};

export type ArrivalReportedEventPayload = FlightEventPayload & {
  payload: { automaticallyDetected: boolean };
};

export type GroundServiceEventPayload = FlightEventPayload & {
  payload: { source: GroundServiceSource };
};

export type TurnaroundServiceEventPayload = FlightEventPayload & {
  payload: {
    service: TurnaroundService;
    state: TurnaroundServiceState;
    operator: string | null;
  };
};

export type PlannedRunwayDesignator = {
  airportId: string;
  designator: string;
};

export type FlightPlanRevisionEventPayload = FlightEventPayload & {
  payload: { source: 'simbrief'; release: number | null; revisionId: string };
};

export type FlightPlanRevisionAcceptedEventPayload =
  FlightPlanRevisionEventPayload & {
    weatherAirports: { start: string[]; stop: string[] };
  };

export type PlanAirportsCreatedEventPayload = FlightEventPayload & {
  airportIds: string[];
  departureRunway: PlannedRunwayDesignator | null;
  arrivalRunway: PlannedRunwayDesignator | null;
};

export abstract class FlightLifecycleEvent<
  P extends FlightEventPayload = FlightEventPayload,
> extends DomainEvent {
  static readonly name: string;

  constructor(public readonly payload: P) {
    super();
  }

  get type(): FlightEventType {
    return (this.constructor as typeof DomainEvent).name as FlightEventType;
  }
}

export class FlightWasCreatedEvent extends FlightLifecycleEvent<AircraftFlightEventPayload> {
  static readonly name = FlightEventType.FlightWasCreated;
}

export class PlanAirportsWereCreatedEvent extends FlightLifecycleEvent<PlanAirportsCreatedEventPayload> {
  static readonly name = FlightEventType.PlanAirportsWereCreated;
}

export class PreliminaryLoadsheetWasUpdatedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.PreliminaryLoadsheetWasUpdated;
}

export class PassengerManifestWasRegeneratedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.PassengerManifestWasRegenerated;
}

export class ScheduledTimesheetWasUpdatedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.ScheduledTimesheetWasUpdated;
}

export class PredictedTimesheetWasUpdatedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.PredictedTimesheetWasUpdated;
}

export class EstimatedTimesheetWasUpdatedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.EstimatedTimesheetWasUpdated;
}

export class FlightPlanRevisionWasFoundEvent extends FlightLifecycleEvent<FlightPlanRevisionEventPayload> {
  static readonly name = FlightEventType.FlightPlanRevisionWasFound;
}

export class FlightPlanRevisionWasAcceptedEvent extends FlightLifecycleEvent<FlightPlanRevisionAcceptedEventPayload> {
  static readonly name = FlightEventType.FlightPlanRevisionWasAccepted;
}

export class FlightPlanRevisionWasRejectedEvent extends FlightLifecycleEvent<FlightPlanRevisionEventPayload> {
  static readonly name = FlightEventType.FlightPlanRevisionWasRejected;
}

export class DepartureParkingPositionWasChangedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.DepartureParkingPositionWasChanged;
}

export class DepartureRunwayWasChangedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.DepartureRunwayWasChanged;
}

export class ArrivalParkingPositionWasChangedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.ArrivalParkingPositionWasChanged;
}

export class ArrivalRunwayWasChangedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.ArrivalRunwayWasChanged;
}

export class AtcCallsignWasChangedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.AtcCallsignWasChanged;
}

export class FlightWasReleasedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.FlightWasReleased;
}

export class PilotCheckedInEvent extends FlightLifecycleEvent<PilotCheckedInEventPayload> {
  static readonly name = FlightEventType.PilotCheckedIn;
}

export class BoardingWasStartedEvent extends FlightLifecycleEvent<GroundServiceEventPayload> {
  static readonly name = FlightEventType.BoardingWasStarted;
}

export class BoardingWasFinishedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.BoardingWasFinished;
}

export class OffBlockWasReportedEvent extends FlightLifecycleEvent<OffBlockReportedEventPayload> {
  static readonly name = FlightEventType.OffBlockWasReported;
}

export class TakeoffWasReportedEvent extends FlightLifecycleEvent<TakeoffReportedEventPayload> {
  static readonly name = FlightEventType.TakeoffWasReported;
}

export class ArrivalWasReportedEvent extends FlightLifecycleEvent<ArrivalReportedEventPayload> {
  static readonly name = FlightEventType.ArrivalWasReported;
}

export class OnBlockWasReportedEvent extends FlightLifecycleEvent<OnBlockReportedEventPayload> {
  static readonly name = FlightEventType.OnBlockWasReported;
}

export class OffboardingWasStartedEvent extends FlightLifecycleEvent<GroundServiceEventPayload> {
  static readonly name = FlightEventType.OffboardingWasStarted;
}

export class OffboardingWasFinishedEvent extends FlightLifecycleEvent<GroundServiceEventPayload> {
  static readonly name = FlightEventType.OffboardingWasFinished;
}

export class TurnaroundServiceWasChangedEvent extends FlightLifecycleEvent<TurnaroundServiceEventPayload> {
  static readonly name = FlightEventType.TurnaroundServiceWasChanged;
}

export class FlightWasClosedEvent extends FlightLifecycleEvent<FlightClosedEventPayload> {
  static readonly name = FlightEventType.FlightWasClosed;
}

export class FlightWasCancelledEvent extends FlightLifecycleEvent<FlightCancelledEventPayload> {
  static readonly name = FlightEventType.FlightWasCancelled;
}

export class ReplacementFlightWasScheduledEvent extends FlightLifecycleEvent<ReplacementScheduledEventPayload> {
  static readonly name = FlightEventType.ReplacementFlightWasScheduled;
}

export class FlightTrackWasSavedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.FlightTrackWasSaved;
}

export class LivePositionReceivedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.LivePositionReceived;
}

export class FlightPathWasUpdatedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.FlightPathWasUpdated;
}

export class EmergencyWasDeclaredEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.EmergencyWasDeclared;
}

export class EmergencyWasUpdatedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.EmergencyWasUpdated;
}

export class EmergencyWasResolvedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.EmergencyWasResolved;
}

export class DiversionWasReportedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.DiversionWasReported;
}

export class DiversionWasUpdatedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.DiversionWasUpdated;
}

export class DelayRequestWasCreatedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.DelayRequestWasCreated;
}

export class DelayReportWasFiledEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.DelayReportWasFiled;
}

export class DelayReportWasAcceptedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.DelayReportWasAccepted;
}

export class DelayReportWasRejectedEvent extends FlightLifecycleEvent {
  static readonly name = FlightEventType.DelayReportWasRejected;
}
