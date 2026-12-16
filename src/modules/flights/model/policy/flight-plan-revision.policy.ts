import { FlightEventScope } from '../event.model';
import { FlightStatus } from '../flight.model';
import {
  FlightPlanRevisionRecord,
  FlightPlanUpdateScope,
} from '../flight-plan-revision.model';
import {
  FlightPlanNotFollowedError,
  FlightPlanRevisionReviewableByCaptainOrOperationsError,
  InvalidStatusToUpdateFlightPlanError,
} from '../error/flight-plan-revision.error';
import { SimbriefPlanAboveSeatCapacityRefusedError } from '../error/flight.error';
import { statusesWithin } from './lifecycle.policy';

const FULL_UPDATE = statusesWithin({
  from: FlightStatus.Created,
  until: FlightStatus.BoardingFinished,
});

const PLAN_ONLY_UPDATE = statusesWithin({
  from: FlightStatus.BoardingFinished,
  until: FlightStatus.TaxiingOut,
});

export const WATCHED_FOR_FLIGHT_PLAN_UPDATES = statusesWithin({
  from: FlightStatus.CheckedIn,
  until: FlightStatus.BoardingFinished,
});

export function flightPlanUpdateScope(
  status: FlightStatus,
): FlightPlanUpdateScope | null {
  if (FULL_UPDATE.includes(status)) {
    return FlightPlanUpdateScope.Full;
  }

  if (PLAN_ONLY_UPDATE.includes(status)) {
    return FlightPlanUpdateScope.PlanOnly;
  }

  return null;
}

export function assertCanUpdateFlightPlan(
  status: FlightStatus,
): FlightPlanUpdateScope {
  const scope = flightPlanUpdateScope(status);

  if (scope === null) {
    throw new InvalidStatusToUpdateFlightPlanError();
  }

  return scope;
}

export function assertFlightPlanFollowed(
  baseline: FlightPlanRevisionRecord | null,
): asserts baseline is FlightPlanRevisionRecord {
  if (baseline === null) {
    throw new FlightPlanNotFollowedError();
  }
}

export function assertCanReviewFlightPlan(
  reviewerScope: FlightEventScope,
  reviewerId: string,
  captainId: string | null,
): void {
  if (
    reviewerScope !== FlightEventScope.Operations &&
    reviewerId !== captainId
  ) {
    throw new FlightPlanRevisionReviewableByCaptainOrOperationsError();
  }
}

export function aboveSeatsRefusal(
  passengers: number,
  seats: number | null,
  refusedAboveSeats: boolean,
): SimbriefPlanAboveSeatCapacityRefusedError | null {
  if (!refusedAboveSeats || seats === null || passengers <= seats) {
    return null;
  }

  return new SimbriefPlanAboveSeatCapacityRefusedError(passengers, seats);
}
