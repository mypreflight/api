import { ApiProperty } from '@nestjs/swagger';
import { FlightStatus } from './flight.model';

export enum FlightCancellationReason {
  SimulatorCrashed = 'simulator_crashed',
  WrongPlanImported = 'wrong_plan_imported',
  PlanNeedsChanges = 'plan_needs_changes',
  ChangeOfPlans = 'change_of_plans',
  Weather = 'weather',
  AircraftProblem = 'aircraft_problem',
  MyPreflightProblem = 'mypreflight_problem',
  TryingOut = 'trying_out',
  Other = 'other',
  NotBoardedWithin24Hours = 'not_boarded_within_24_hours',
  LeftUnfinished = 'left_unfinished',
}

export const STATED_CANCELLATION_REASONS = [
  FlightCancellationReason.SimulatorCrashed,
  FlightCancellationReason.WrongPlanImported,
  FlightCancellationReason.PlanNeedsChanges,
  FlightCancellationReason.ChangeOfPlans,
  FlightCancellationReason.Weather,
  FlightCancellationReason.AircraftProblem,
  FlightCancellationReason.MyPreflightProblem,
  FlightCancellationReason.TryingOut,
  FlightCancellationReason.Other,
] as const;

export type StatedCancellationReason =
  (typeof STATED_CANCELLATION_REASONS)[number];

export type SystemCancellationReason =
  | FlightCancellationReason.NotBoardedWithin24Hours
  | FlightCancellationReason.LeftUnfinished;

export const CANCELLATION_NOTE_MAX_LENGTH = 280;

export enum FlightCanceller {
  Pilot = 'pilot',
  Operations = 'operations',
  System = 'system',
}

export type NewFlightCancellation = {
  reason: FlightCancellationReason;
  note: string | null;
  statusAtCancellation: FlightStatus;
  cancelledBy: FlightCanceller;
  cancellerId: string | null;
  replacementFlightId: string | null;
};

export class FlightCancellation {
  @ApiProperty({
    description:
      'Why the flight was cancelled. A pilot or Operations give one of the stated reasons; the platform itself cancels with `not_boarded_within_24_hours` or `left_unfinished`.',
    enum: FlightCancellationReason,
    example: FlightCancellationReason.SimulatorCrashed,
  })
  reason!: FlightCancellationReason;

  @ApiProperty({
    description:
      'The short note given with the reason, seen only by the captain and Operations',
    type: 'string',
    nullable: true,
    maxLength: CANCELLATION_NOTE_MAX_LENGTH,
    example: 'The sim froze over the Atlantic.',
  })
  note!: string | null;

  @ApiProperty({
    description: 'The status the flight had reached when it was cancelled',
    enum: FlightStatus,
    example: FlightStatus.InCruise,
  })
  statusAtCancellation!: FlightStatus;

  @ApiProperty({
    description: 'Who cancelled the flight',
    enum: FlightCanceller,
    example: FlightCanceller.Pilot,
  })
  cancelledBy!: FlightCanceller;

  @ApiProperty({
    description: 'When the flight was cancelled',
    example: '2026-12-08T14:05:00.000Z',
  })
  cancelledAt!: Date;

  @ApiProperty({
    description:
      'The flight put back on the schedule in its place, when a flight Operations planned is to be flown again',
    type: 'string',
    format: 'uuid',
    nullable: true,
    example: null,
  })
  replacementFlightId!: string | null;
}
