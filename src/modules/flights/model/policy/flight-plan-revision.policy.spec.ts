import { FlightStatus } from '../flight.model';
import { FlightPlanUpdateScope } from '../flight-plan-revision.model';
import {
  FlightPlanNotFollowedError,
  FlightPlanRevisionReviewableByCaptainOrOperationsError,
  InvalidStatusToUpdateFlightPlanError,
} from '../error/flight-plan-revision.error';
import { SimbriefPlanAboveSeatCapacityRefusedError } from '../error/flight.error';
import {
  WATCHED_FOR_FLIGHT_PLAN_UPDATES,
  aboveSeatsRefusal,
  assertCanAcceptAboveSeats,
  assertCanReviewFlightPlan,
  assertCanUpdateFlightPlan,
  assertFlightPlanFollowed,
  flightPlanUpdateScope,
} from './flight-plan-revision.policy';

describe('flightPlanUpdateScope', () => {
  it.each([
    FlightStatus.Created,
    FlightStatus.Ready,
    FlightStatus.CheckedIn,
    FlightStatus.BoardingStarted,
  ])('updates everything, the load included, while %s', (status) => {
    expect(flightPlanUpdateScope(status)).toBe(FlightPlanUpdateScope.Full);
  });

  it('updates the plan without the load once boarding has finished', () => {
    expect(flightPlanUpdateScope(FlightStatus.BoardingFinished)).toBe(
      FlightPlanUpdateScope.PlanOnly,
    );
  });

  it.each([
    FlightStatus.TaxiingOut,
    FlightStatus.InCruise,
    FlightStatus.OnBlock,
    FlightStatus.Closed,
    FlightStatus.Cancelled,
  ])('updates nothing once %s', (status) => {
    expect(flightPlanUpdateScope(status)).toBeNull();
    expect(() => assertCanUpdateFlightPlan(status)).toThrow(
      InvalidStatusToUpdateFlightPlanError,
    );
  });
});

describe('WATCHED_FOR_FLIGHT_PLAN_UPDATES', () => {
  it('watches SimBrief from check-in until boarding finishes', () => {
    expect(WATCHED_FOR_FLIGHT_PLAN_UPDATES).toEqual([
      FlightStatus.CheckedIn,
      FlightStatus.BoardingStarted,
    ]);
  });
});

describe('assertFlightPlanFollowed', () => {
  it('refuses a flight with no plan revision to compare against', () => {
    expect(() => assertFlightPlanFollowed(null)).toThrow(
      FlightPlanNotFollowedError,
    );
  });
});

describe('assertCanReviewFlightPlan', () => {
  it('lets the captain and Operations review', () => {
    expect(() =>
      assertCanReviewFlightPlan({ isOperations: false, isCaptain: true }),
    ).not.toThrow();
    expect(() =>
      assertCanReviewFlightPlan({ isOperations: true, isCaptain: false }),
    ).not.toThrow();
  });

  it('refuses any other crew member', () => {
    expect(() =>
      assertCanReviewFlightPlan({ isOperations: false, isCaptain: false }),
    ).toThrow(FlightPlanRevisionReviewableByCaptainOrOperationsError);
  });
});

describe('aboveSeatsRefusal', () => {
  it('refuses a plan above the seats for a pilot who refuses such plans', () => {
    expect(
      aboveSeatsRefusal({
        passengers: 348,
        seats: 220,
        refusedAboveSeats: true,
      }),
    ).toBeInstanceOf(SimbriefPlanAboveSeatCapacityRefusedError);
    expect(() =>
      assertCanAcceptAboveSeats({
        passengers: 348,
        seats: 220,
        refusedAboveSeats: true,
      }),
    ).toThrow(SimbriefPlanAboveSeatCapacityRefusedError);
  });

  it('accepts it for anyone else, and any plan that fits the seats', () => {
    expect(
      aboveSeatsRefusal({
        passengers: 348,
        seats: 220,
        refusedAboveSeats: false,
      }),
    ).toBeNull();
    expect(
      aboveSeatsRefusal({
        passengers: 200,
        seats: 220,
        refusedAboveSeats: true,
      }),
    ).toBeNull();
    expect(
      aboveSeatsRefusal({
        passengers: 348,
        seats: null,
        refusedAboveSeats: true,
      }),
    ).toBeNull();
  });
});
