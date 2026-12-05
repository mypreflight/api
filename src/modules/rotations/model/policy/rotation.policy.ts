import {
  FlightNotAttachableError,
  InvalidLegError,
  LegAirportsFrozenError,
  LegLockedError,
  LegSetFrozenError,
  RotationChainError,
  RotationImmutableError,
  RotationNotActiveError,
  RotationNotCancelableError,
  RotationNotDeletableError,
  RotationNotEditableError,
  RotationNotReadyableError,
} from '../error/rotation.error';
import { FlightStatus } from '../../../flights/model/flight.model';
import { LegShape, RotationStatus } from '../rotation.model';

const MIN_LEGS_TO_MARK_READY = 2;

const PRE_CHECK_IN_STATUSES: FlightStatus[] = [
  FlightStatus.Created,
  FlightStatus.Ready,
];

const FLIGHT_ATTACHABLE_ROTATION_STATUSES: RotationStatus[] = [
  RotationStatus.Draft,
  RotationStatus.Ready,
  RotationStatus.InProgress,
];

function isFlightPreCheckIn(status: FlightStatus): boolean {
  return PRE_CHECK_IN_STATUSES.includes(status);
}

export function assertCanChangeLegSet(status: RotationStatus): void {
  if (status !== RotationStatus.Draft) {
    throw new LegSetFrozenError();
  }
}

export function assertCanEditRotation(status: RotationStatus): void {
  if (status !== RotationStatus.Draft) {
    throw new RotationNotEditableError();
  }
}

export function assertCanMarkRotationReady(
  status: RotationStatus,
  legCount: number,
): void {
  if (status !== RotationStatus.Draft) {
    throw new RotationNotReadyableError(
      'Only a draft rotation can be marked ready.',
    );
  }

  if (legCount < MIN_LEGS_TO_MARK_READY) {
    throw new RotationNotReadyableError(
      'A rotation must have at least two legs to be marked ready.',
    );
  }
}

export function assertCanMoveLegAirports(status: RotationStatus): void {
  if (status !== RotationStatus.Draft) {
    throw new LegAirportsFrozenError();
  }
}

export function assertCanRemoveRotation(status: RotationStatus): void {
  if (status !== RotationStatus.Draft) {
    throw new RotationNotDeletableError();
  }
}

export function assertCanChangeLegFlight(status: RotationStatus): void {
  if (!FLIGHT_ATTACHABLE_ROTATION_STATUSES.includes(status)) {
    throw new RotationNotActiveError();
  }
}

export function assertCanUpdateLeg(status: RotationStatus): void {
  if (status === RotationStatus.Finished) {
    throw new RotationImmutableError();
  }
}

export function assertCanCancelRotation(status: RotationStatus): void {
  if (status !== RotationStatus.Ready) {
    throw new RotationNotCancelableError();
  }
}

export function assertCanReshapeLeg(
  status: RotationStatus,
  legsAfterChange: LegShape[],
): void {
  if (status !== RotationStatus.Draft) {
    assertChainContinuous(legsAfterChange);
  }
}

export function assertCanAttachFlight(flightStatus: FlightStatus): void {
  if (!isFlightPreCheckIn(flightStatus)) {
    throw new FlightNotAttachableError(
      'Only a flight that has not checked in yet can be attached to a leg.',
    );
  }
}

export function assertLegUnlocked(flightStatus: FlightStatus | null): void {
  if (flightStatus !== null && !isFlightPreCheckIn(flightStatus)) {
    throw new LegLockedError();
  }
}

export function assertLegValid(leg: LegShape): void {
  if (leg.departureId === leg.arrivalId) {
    throw new InvalidLegError(
      'Leg departure and arrival airports must differ.',
    );
  }

  if (leg.offBlockTime.getTime() >= leg.onBlockTime.getTime()) {
    throw new InvalidLegError(
      'Leg off-block time must be earlier than its on-block time.',
    );
  }
}

export function assertChainContinuous(legs: LegShape[]): void {
  const ordered = [...legs].sort(
    (a, b) => a.offBlockTime.getTime() - b.offBlockTime.getTime(),
  );

  for (let index = 1; index < ordered.length; index++) {
    const previous = ordered[index - 1];
    const current = ordered[index];

    if (current.departureId !== previous.arrivalId) {
      throw new RotationChainError(
        'Each leg must depart from the previous leg arrival airport.',
      );
    }

    if (current.offBlockTime.getTime() < previous.onBlockTime.getTime()) {
      throw new RotationChainError('Rotation legs must not overlap in time.');
    }
  }
}
