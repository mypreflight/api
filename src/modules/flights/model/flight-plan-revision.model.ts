import { ApiProperty } from '@nestjs/swagger';
import { AirportType } from '../../airports/model/airport.model';
import { FlightEventScope } from '../../../core/domain/events/dto/flight.events';
import { EventActor } from './event.model';
import { FlightLoadsheet, Loadsheet } from './loadsheet.model';

export type AlternateAirportCandidate = {
  icaoCode: string;
  type: AirportType;
};

export enum FlightPlanRevisionStatus {
  Imported = 'imported',
  Pending = 'pending',
  Accepted = 'accepted',
  Rejected = 'rejected',
  Superseded = 'superseded',
  Expired = 'expired',
}

export const BASELINE_REVISION_STATUSES: readonly FlightPlanRevisionStatus[] = [
  FlightPlanRevisionStatus.Imported,
  FlightPlanRevisionStatus.Accepted,
];

export enum FlightPlanUpdateScope {
  Full = 'full',
  PlanOnly = 'plan_only',
}

export enum FlightPlanMismatch {
  Departure = 'departure',
  Destination = 'destination',
  AircraftType = 'aircraft_type',
  Registration = 'registration',
  Airline = 'airline',
  DepartureTime = 'departure_time',
}

export enum FlightPlanCheckOutcome {
  NewRevision = 'new_revision',
  Pending = 'pending',
  UpToDate = 'up_to_date',
  Rejected = 'rejected',
  Mismatch = 'mismatch',
}

export enum FlightChangeSource {
  Simbrief = 'simbrief',
}

export const DEPARTURE_WINDOW_HOURS = 6;

export type PlanTimes = {
  offBlockTime: string;
  takeoffTime: string;
  arrivalTime: string;
  onBlockTime: string;
};

export type FlightPlanFacts = {
  requestId: number;
  release: number | null;
  generatedAt: string | null;
  airline: string;
  flightNumber: string;
  atcCallsign: string | null;
  departure: string;
  destination: string;
  aircraftType: string;
  registration: string;
  estimated: PlanTimes;
  route: string | null;
  cruiseAltitude: number | null;
  routeDistance: number | null;
  timeEnroute: number | null;
  alternates: string[];
  enrouteAlternate: string | null;
  isEtops: boolean;
  etopsAirports: string[];
  departureRunway: string | null;
  arrivalRunway: string | null;
  tripFuel: number;
  blockFuel: number;
};

export type FlightPlanIdentity = Pick<
  FlightPlanFacts,
  'departure' | 'destination' | 'aircraftType' | 'registration' | 'airline'
> & {
  scheduledOffBlockTime: Date;
};

export type FlightPlanRevisionRecord = {
  id: string;
  flightId: string;
  simbriefRequestId: number;
  release: number | null;
  generatedAt: Date | null;
  status: FlightPlanRevisionStatus;
  facts: FlightPlanFacts;
  foundAt: Date;
  decidedAt: Date | null;
  decidedBy: EventActor | null;
  decidedByScope: FlightEventScope | null;
};

export type FlightPlanUpdateContext = {
  flightId: string;
  status: string;
  createdById: string | null;
  captainId: string | null;
  scheduledOffBlockTime: Date | null;
  departureAirportId: string | null;
  destinationAirportId: string | null;
  baseline: FlightPlanRevisionRecord | null;
};

export type PlanIdentityChange = {
  flightNumber?: string;
  callsign?: string;
  isEtops?: boolean;
};

export type LoadsheetProposal = {
  current: FlightLoadsheet | null;
  proposed: Loadsheet;
  plannedPassengers: number;
  seats: number | null;
  replacesOperationsRevision: boolean;
};

export type ManifestRedraws = {
  passengerList: boolean;
  cargoManifest: boolean;
};

export class TextChange {
  @ApiProperty({ nullable: true, type: String, example: 'KLM123' })
  before!: string | null;

  @ApiProperty({ nullable: true, type: String, example: 'KLM124' })
  after!: string | null;
}

export class NumberChange {
  @ApiProperty({ nullable: true, type: Number, example: 38000 })
  before!: number | null;

  @ApiProperty({ nullable: true, type: Number, example: 34000 })
  after!: number | null;
}

export class PlanTimesResponse {
  @ApiProperty({ example: '2026-12-15T11:45:00.000Z', type: 'string' })
  offBlockTime!: string;

  @ApiProperty({ example: '2026-12-15T12:05:00.000Z', type: 'string' })
  takeoffTime!: string;

  @ApiProperty({ example: '2026-12-15T20:17:00.000Z', type: 'string' })
  arrivalTime!: string;

  @ApiProperty({ example: '2026-12-15T20:32:00.000Z', type: 'string' })
  onBlockTime!: string;
}

export class EstimatedTimesChange {
  @ApiProperty({ type: PlanTimesResponse })
  before!: PlanTimesResponse;

  @ApiProperty({ type: PlanTimesResponse })
  after!: PlanTimesResponse;
}

export class AirportListChange {
  @ApiProperty({ type: [String], example: ['KBWI', 'KPHL'] })
  before!: string[];

  @ApiProperty({ type: [String], example: ['KBOS', 'KBWI', 'KPHL'] })
  after!: string[];

  @ApiProperty({ type: [String], example: ['KBOS'] })
  added!: string[];

  @ApiProperty({ type: [String], example: [] })
  removed!: string[];
}

export class EtopsChange {
  @ApiProperty({ example: false })
  before!: boolean;

  @ApiProperty({ example: true })
  after!: boolean;

  @ApiProperty({ type: [String], example: ['CYQX', 'EINN'] })
  airportsAdded!: string[];

  @ApiProperty({ type: [String], example: [] })
  airportsRemoved!: string[];
}

export class LoadsheetChange {
  @ApiProperty({
    description:
      'Whether accepting issues the new loadsheet revision now. False once boarding has finished: the final loadsheet carries the load, so only the plan changes.',
    example: true,
  })
  applies!: boolean;

  @ApiProperty({
    description: 'Revision of the current loadsheet',
    nullable: true,
    type: Number,
    example: 3,
  })
  currentRevision!: number | null;

  @ApiProperty({
    description:
      'Revision the loadsheet issued on accepting gets, or null when it does not apply',
    nullable: true,
    type: Number,
    example: 4,
  })
  nextRevision!: number | null;

  @ApiProperty({
    description:
      'Whether the current loadsheet was issued by Operations by hand, so accepting replaces their figures',
    example: false,
  })
  replacesOperationsRevision!: boolean;

  @ApiProperty({
    description:
      'Passengers on the current loadsheet and on the new one, capped at the seats',
    type: NumberChange,
  })
  passengers!: NumberChange;

  @ApiProperty({ description: 'Passengers the plan carries', example: 392 })
  plannedPassengers!: number;

  @ApiProperty({
    description: 'Seats of the cabin layout, or null with no layout',
    nullable: true,
    type: Number,
    example: 516,
  })
  seats!: number | null;

  @ApiProperty({
    description:
      'Whether the plan carries more passengers than seats, so the passenger list stops at the seats while the weights stay as planned',
    example: false,
  })
  cappedAtSeats!: boolean;

  @ApiProperty({ description: 'Cargo in tons', type: NumberChange })
  cargo!: NumberChange;

  @ApiProperty({ description: 'Payload in tons', type: NumberChange })
  payload!: NumberChange;

  @ApiProperty({ description: 'Zero fuel weight in tons', type: NumberChange })
  zeroFuelWeight!: NumberChange;

  @ApiProperty({ description: 'Block fuel in tons', type: NumberChange })
  blockFuel!: NumberChange;

  @ApiProperty({
    description: 'Whether the passenger information list is drawn again',
    example: true,
  })
  redrawsPassengerList!: boolean;

  @ApiProperty({
    description: 'Whether the cargo manifest and the NOTOC are drawn again',
    example: true,
  })
  redrawsCargoManifest!: boolean;
}

export class FlightPlanChanges {
  @ApiProperty({ type: TextChange, nullable: true })
  flightNumber!: TextChange | null;

  @ApiProperty({ type: TextChange, nullable: true })
  atcCallsign!: TextChange | null;

  @ApiProperty({
    description:
      'Estimated times of the plan. The scheduled times never change.',
    type: EstimatedTimesChange,
    nullable: true,
  })
  estimatedTimes!: EstimatedTimesChange | null;

  @ApiProperty({ type: TextChange, nullable: true })
  route!: TextChange | null;

  @ApiProperty({
    description: 'Initial cruise altitude in feet',
    type: NumberChange,
    nullable: true,
  })
  cruiseAltitude!: NumberChange | null;

  @ApiProperty({
    description: 'Route distance in nautical miles',
    type: NumberChange,
    nullable: true,
  })
  routeDistance!: NumberChange | null;

  @ApiProperty({
    description: 'Time enroute in minutes',
    type: NumberChange,
    nullable: true,
  })
  timeEnroute!: NumberChange | null;

  @ApiProperty({
    description: 'Destination alternates, in the order of the plan',
    type: AirportListChange,
    nullable: true,
  })
  alternates!: AirportListChange | null;

  @ApiProperty({ type: TextChange, nullable: true })
  enrouteAlternate!: TextChange | null;

  @ApiProperty({ type: EtopsChange, nullable: true })
  etops!: EtopsChange | null;

  @ApiProperty({ type: TextChange, nullable: true })
  departureRunway!: TextChange | null;

  @ApiProperty({ type: TextChange, nullable: true })
  arrivalRunway!: TextChange | null;

  @ApiProperty({
    description: 'Trip fuel of the plan in tons',
    type: NumberChange,
    nullable: true,
  })
  tripFuel!: NumberChange | null;

  @ApiProperty({
    description:
      'Loadsheet the plan issues, or null when its figures match the current loadsheet',
    type: LoadsheetChange,
    nullable: true,
  })
  loadsheet!: LoadsheetChange | null;
}

export class FlightPlanRevisionResponse {
  @ApiProperty({ example: '0b1b7e5e-1f6e-4b8e-9a43-2f1c0f3e2d11' })
  id!: string;

  @ApiProperty({
    description: 'Release number SimBrief gave the plan',
    nullable: true,
    type: Number,
    example: 5,
  })
  release!: number | null;

  @ApiProperty({
    description: 'Time SimBrief generated the plan',
    nullable: true,
    type: 'string',
    example: '2026-12-15T10:44:04.000Z',
  })
  generatedAt!: Date | null;

  @ApiProperty({ enum: FlightPlanRevisionStatus, example: 'pending' })
  status!: FlightPlanRevisionStatus;

  @ApiProperty({
    description: 'Time MyPreflight found the plan in SimBrief',
    type: 'string',
    example: '2026-12-15T10:46:00.000Z',
  })
  foundAt!: Date;

  @ApiProperty({ nullable: true, type: 'string', example: null })
  decidedAt!: Date | null;

  @ApiProperty({
    description: 'Who accepted or rejected the plan',
    nullable: true,
    type: EventActor,
  })
  decidedBy!: EventActor | null;

  @ApiProperty({
    description:
      'Whether the pilot (`user`) or Operations (`operations`) decided',
    nullable: true,
    enum: [FlightEventScope.User, FlightEventScope.Operations],
    example: null,
  })
  decidedByScope!: FlightEventScope | null;
}

export class PendingFlightPlanRevisionResponse extends FlightPlanRevisionResponse {
  @ApiProperty({
    description: 'Release of the plan the flight uses now',
    nullable: true,
    type: Number,
    example: 2,
  })
  basedOnRelease!: number | null;

  @ApiProperty({
    description:
      'What accepting applies now: everything (`full`) until boarding finishes, then the plan without the load (`plan_only`) until off-block',
    enum: FlightPlanUpdateScope,
    example: FlightPlanUpdateScope.Full,
  })
  scope!: FlightPlanUpdateScope;

  @ApiProperty({
    description:
      'Why the signed-in user cannot accept the plan, or null when they can',
    nullable: true,
    type: String,
    example: null,
  })
  acceptRefusal!: string | null;

  @ApiProperty({ type: FlightPlanChanges })
  changes!: FlightPlanChanges;
}

export class LatestSimbriefPlan {
  @ApiProperty({ nullable: true, type: Number, example: 5 })
  release!: number | null;

  @ApiProperty({ example: 'KLM' })
  airline!: string;

  @ApiProperty({ example: '123' })
  flightNumber!: string;

  @ApiProperty({ example: 'EHAM' })
  departure!: string;

  @ApiProperty({ example: 'KJFK' })
  destination!: string;

  @ApiProperty({ example: 'A388' })
  aircraftType!: string;

  @ApiProperty({ example: 'N388SB' })
  registration!: string;

  @ApiProperty({ type: 'string', example: '2026-12-15T12:45:00.000Z' })
  offBlockTime!: string;
}

export class FlightPlanCheckResponse {
  @ApiProperty({ enum: FlightPlanCheckOutcome, example: 'new_revision' })
  outcome!: FlightPlanCheckOutcome;

  @ApiProperty({
    description:
      'Why the latest SimBrief plan cannot update this flight, when the outcome is `mismatch`',
    nullable: true,
    enum: FlightPlanMismatch,
    example: null,
  })
  mismatch!: FlightPlanMismatch | null;

  @ApiProperty({ type: LatestSimbriefPlan })
  latestPlan!: LatestSimbriefPlan;

  @ApiProperty({
    description: 'The revision the latest plan is, unless it is a mismatch',
    nullable: true,
    type: FlightPlanRevisionResponse,
  })
  revision!: FlightPlanRevisionResponse | null;
}

export class FlightPlanRevisionsResponse {
  @ApiProperty({
    description:
      'The newer SimBrief plan waiting for the captain or Operations to accept or reject it, with what it changes, or null when none waits',
    nullable: true,
    type: PendingFlightPlanRevisionResponse,
  })
  pending!: PendingFlightPlanRevisionResponse | null;

  @ApiProperty({
    description:
      'Every SimBrief plan the flight was imported from or offered, oldest first',
    type: [FlightPlanRevisionResponse],
  })
  revisions!: FlightPlanRevisionResponse[];
}
