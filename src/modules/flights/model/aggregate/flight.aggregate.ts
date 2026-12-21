import { AggregateRoot } from '@nestjs/cqrs';
import {
  ArrivalParkingPositionWasChangedEvent,
  ArrivalRunwayWasChangedEvent,
  ArrivalWasReportedEvent,
  AtcCallsignWasChangedEvent,
  BoardingWasFinishedEvent,
  BoardingWasStartedEvent,
  CaptainWasAssignedEvent,
  DepartureParkingPositionWasChangedEvent,
  DepartureRunwayWasChangedEvent,
  FlightEventPayload,
  FlightEventScope,
  FlightLifecycleEvent,
  FlightWasCancelledEvent,
  FlightWasClosedEvent,
  FlightWasReleasedEvent,
  GroundServiceSource,
  OffBlockWasReportedEvent,
  OffboardingWasFinishedEvent,
  OffboardingWasStartedEvent,
  OnBlockWasReportedEvent,
  PilotCheckedInEvent,
  PredictedTimesheetWasUpdatedEvent,
  EstimatedTimesheetWasUpdatedEvent,
  ScheduledTimesheetWasUpdatedEvent,
  TakeoffWasReportedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { AirportType } from '../../../airports/model/airport.model';
import {
  FlightServiceType,
  FlightStatus,
  FlightTracking,
  FlightActor,
  FlightClosure,
  FlightSnapshot,
  FlightTimes,
  PlannedRunways,
} from '../flight.model';
import { SchedulePatch } from '../timesheet.model';
import { minutesBetween } from '../calculation/timesheet.calculation';
import { TimesheetScheduleName } from '../timesheet.model';
import {
  InvalidStatusToCheckInError,
  InvalidStatusToCloseFlightError,
  InvalidStatusToFinishBoardingError,
  InvalidStatusToFinishOffboardingError,
  InvalidStatusToMarkAsReadyError,
  InvalidStatusToReportArrivedError,
  InvalidStatusToReportOffBlockError,
  InvalidStatusToReportOnBlockError,
  InvalidStatusToReportTakenOffError,
  InvalidStatusToStartBoardingError,
  InvalidStatusToStartOffboardingError,
  PreliminaryLoadsheetMissingError,
} from '../error/flight.error';
import { UnresolvedEmergencyCannotCloseFlightError } from '../error/emergency.error';
import { FlightHasUnacceptedDelayError } from '../error/delay.error';
import { StatusError } from '../flight.model';
import {
  assertCanAssignPlannedRunways,
  assertCanChangeArrivalParkingPosition,
  assertCanChangeArrivalRunway,
  assertCanChangeAtcCallsign,
  assertCanChangeDepartureParkingPosition,
  assertCanChangeDepartureRunway,
  assertCanChangeServiceType,
  mayFillArrivalParkingPositionFromGsx,
  mayFillDepartureParkingPositionFromGsx,
  mayProposeParkingPositionFromGsx,
} from '../policy/flight.policy';
import {
  assertCanPredict,
  assertCanReschedule,
} from '../policy/timesheet.policy';
import { assertCanCancelFlight } from '../policy/cancellation.policy';
import {
  assertCanAssignCaptain,
  assertMayCheckIn,
} from '../policy/captain.policy';
import { assertCanUpdateFlightPlan } from '../policy/flight-plan-revision.policy';
import {
  assertCanCloseAutomatically,
  assertStillNotOnBlock,
} from '../policy/abandoned-flight.policy';

export class Flight extends AggregateRoot<FlightLifecycleEvent> {
  private constructor(private readonly state: FlightSnapshot) {
    super();
  }

  static restore(snapshot: FlightSnapshot): Flight {
    return new Flight(structuredClone(snapshot));
  }

  get id(): string {
    return this.state.id;
  }

  get status(): FlightStatus {
    return this.state.status;
  }

  get aircraftId(): string {
    return this.state.aircraftId;
  }

  get isDiverted(): boolean {
    return this.state.isDiversionDeclared;
  }

  get captainId(): string | null {
    return this.state.captainId;
  }

  get isPlannedByOperations(): boolean {
    return this.state.isPlannedByOperations;
  }

  get actualTakeoffTime(): Date | null {
    return this.state.timesheet.actual.takeoffTime;
  }

  snapshot(): FlightSnapshot {
    return structuredClone(this.state);
  }

  markAsReady(
    actor: FlightActor,
    hasPreliminaryLoadsheet: boolean,
    captainId: string,
  ): void {
    this.expectStatus(FlightStatus.Created, InvalidStatusToMarkAsReadyError);

    if (!hasPreliminaryLoadsheet) {
      throw new PreliminaryLoadsheetMissingError();
    }

    this.state.status = FlightStatus.Ready;
    this.state.captainId = captainId;
    this.apply(
      new FlightWasReleasedEvent({
        ...this.eventFor(actor),
        payload: { captainId },
      }),
    );
  }

  assignCaptain(actor: FlightActor, captainId: string): void {
    assertCanAssignCaptain(this.state.status);

    if (this.state.captainId === captainId) {
      return;
    }

    this.state.captainId = captainId;
    this.apply(
      new CaptainWasAssignedEvent({
        ...this.eventFor(actor),
        payload: { captainId },
      }),
    );
  }

  checkIn(pilotId: string, estimated: SchedulePatch): void {
    this.expectStatus(FlightStatus.Ready, InvalidStatusToCheckInError);
    assertMayCheckIn(this.state.captainId, pilotId);

    this.state.status = FlightStatus.CheckedIn;
    this.patchTimes('estimated', estimated);
    this.apply(
      new PilotCheckedInEvent({
        ...this.eventFor({ id: pilotId, scope: FlightEventScope.User }),
        aircraftId: this.state.aircraftId,
        airportIds: this.airportIds(),
      }),
    );
  }

  startBoarding(actor: FlightActor, source: GroundServiceSource): void {
    this.expectStatus(
      FlightStatus.CheckedIn,
      InvalidStatusToStartBoardingError,
    );

    this.state.status = FlightStatus.BoardingStarted;
    this.apply(
      new BoardingWasStartedEvent({
        ...this.eventFor(actor),
        payload: { source },
      }),
    );
  }

  finishBoarding(actor: FlightActor): void {
    this.expectStatus(
      FlightStatus.BoardingStarted,
      InvalidStatusToFinishBoardingError,
    );

    this.state.status = FlightStatus.BoardingFinished;
    this.apply(new BoardingWasFinishedEvent(this.eventFor(actor)));
  }

  canReportOffBlock(): boolean {
    return this.state.status === FlightStatus.BoardingFinished;
  }

  reportOffBlock(
    actor: FlightActor,
    offBlockTime: Date,
    automaticallyDetected: boolean,
  ): void {
    this.expectStatus(
      FlightStatus.BoardingFinished,
      InvalidStatusToReportOffBlockError,
    );

    this.state.status = FlightStatus.TaxiingOut;
    this.state.timesheet.actual = {
      offBlockTime,
      takeoffTime: null,
      arrivalTime: null,
      onBlockTime: null,
    };
    this.apply(
      new OffBlockWasReportedEvent({
        ...this.eventFor(actor),
        aircraftId: this.state.aircraftId,
        payload: { automaticallyDetected },
      }),
    );
  }

  canReportTakeoff(): boolean {
    return this.state.status === FlightStatus.TaxiingOut;
  }

  reportTakeoff(
    actor: FlightActor,
    takeoffTime: Date,
    automaticallyDetected: boolean,
  ): void {
    this.expectStatus(
      FlightStatus.TaxiingOut,
      InvalidStatusToReportTakenOffError,
    );

    this.state.status = FlightStatus.InCruise;
    this.state.timesheet.actual.takeoffTime = takeoffTime;
    this.apply(
      new TakeoffWasReportedEvent({
        ...this.eventFor(actor),
        payload: { automaticallyDetected },
      }),
    );
  }

  canReportArrival(): boolean {
    return this.state.status === FlightStatus.InCruise;
  }

  reportArrival(
    actor: FlightActor,
    arrivalTime: Date,
    automaticallyDetected: boolean,
  ): void {
    this.expectStatus(FlightStatus.InCruise, InvalidStatusToReportArrivedError);

    this.state.status = FlightStatus.TaxiingIn;
    this.state.timesheet.actual.arrivalTime = arrivalTime;
    this.apply(
      new ArrivalWasReportedEvent({
        ...this.eventFor(actor),
        payload: { automaticallyDetected },
      }),
    );
  }

  reportOnBlock(
    actor: FlightActor,
    onBlockTime: Date,
    diversionAirportId: string | null,
  ): void {
    this.expectStatus(
      FlightStatus.TaxiingIn,
      InvalidStatusToReportOnBlockError,
    );

    const actual = this.state.timesheet.actual;
    actual.onBlockTime = onBlockTime;

    this.state.status = FlightStatus.OnBlock;
    this.state.completion = {
      actualAirborneMinutes: minutesBetween(
        actual.takeoffTime,
        actual.arrivalTime,
      ),
      actualBlockMinutes: minutesBetween(actual.offBlockTime, onBlockTime),
      completedAt: onBlockTime,
    };
    this.apply(
      new OnBlockWasReportedEvent({
        ...this.eventFor(actor),
        aircraftId: this.state.aircraftId,
        landingAirportId: this.landingAirportId(diversionAirportId),
        airportIds: this.airportIds(),
      }),
    );
  }

  startOffboarding(actor: FlightActor, source: GroundServiceSource): void {
    this.expectStatus(
      FlightStatus.OnBlock,
      InvalidStatusToStartOffboardingError,
    );

    this.state.status = FlightStatus.OffboardingStarted;
    this.apply(
      new OffboardingWasStartedEvent({
        ...this.eventFor(actor),
        payload: { source },
      }),
    );
  }

  finishOffboarding(actor: FlightActor, source: GroundServiceSource): void {
    this.expectStatus(
      FlightStatus.OffboardingStarted,
      InvalidStatusToFinishOffboardingError,
    );

    this.state.status = FlightStatus.OffboardingFinished;
    this.apply(
      new OffboardingWasFinishedEvent({
        ...this.eventFor(actor),
        payload: { source },
      }),
    );
  }

  close(actor: FlightActor, closure: FlightClosure): void {
    this.expectStatus(
      FlightStatus.OffboardingFinished,
      InvalidStatusToCloseFlightError,
    );

    if (closure.hasUnresolvedEmergency) {
      throw new UnresolvedEmergencyCannotCloseFlightError();
    }

    if (!closure.isDelayCleared) {
      throw new FlightHasUnacceptedDelayError();
    }

    this.state.status = FlightStatus.Closed;
    this.state.actualFuelBurned = closure.actualFuelBurned;
    this.apply(
      new FlightWasClosedEvent({
        ...this.eventFor(actor),
        aircraftId: this.state.aircraftId,
      }),
    );
  }

  closeBeforeOnBlock(diversionAirportId: string | null): void {
    assertStillNotOnBlock(this.state.status);

    this.state.status = FlightStatus.Closed;
    this.apply(
      new FlightWasClosedEvent({
        ...this.eventFor({ id: null, scope: FlightEventScope.Operations }),
        aircraftId: this.state.aircraftId,
        closedBeforeOnBlock: {
          landingAirportId: this.landingAirportId(diversionAirportId),
          airportIds: this.airportIds(),
        },
      }),
    );
  }

  closeAutomatically(): void {
    assertCanCloseAutomatically(this.state.status);

    this.state.status = FlightStatus.Closed;
    this.apply(
      new FlightWasClosedEvent({
        ...this.eventFor({ id: null, scope: FlightEventScope.Operations }),
        aircraftId: this.state.aircraftId,
      }),
    );
  }

  reschedule(actor: FlightActor, schedule: SchedulePatch): void {
    assertCanReschedule(this.state.status);

    this.patchTimes('scheduled', schedule);
    this.apply(new ScheduledTimesheetWasUpdatedEvent(this.eventFor(actor)));
  }

  predict(actor: FlightActor, prediction: SchedulePatch): void {
    assertCanPredict(this.state.status, prediction);

    this.patchTimes('predicted', prediction);
    this.apply(new PredictedTimesheetWasUpdatedEvent(this.eventFor(actor)));
  }

  reviseEstimates(actor: FlightActor, estimated: SchedulePatch): void {
    assertCanUpdateFlightPlan(this.state.status);

    this.patchTimes('estimated', estimated);
    this.apply(new EstimatedTimesheetWasUpdatedEvent(this.eventFor(actor)));
  }

  changeAtcCallsign(actor: FlightActor, atcCallsign: string | null): void {
    assertCanChangeAtcCallsign(this.state.status);

    this.state.atcCallsign = atcCallsign;
    this.apply(new AtcCallsignWasChangedEvent(this.eventFor(actor)));
  }

  changeDepartureRunway(actor: FlightActor, runwayId: string): void {
    assertCanChangeDepartureRunway(this.state.status);

    this.state.departureRunwayId = runwayId;
    this.apply(new DepartureRunwayWasChangedEvent(this.eventFor(actor)));
  }

  changeArrivalRunway(actor: FlightActor, runwayId: string): void {
    assertCanChangeArrivalRunway(this.state.status);

    this.state.arrivalRunwayId = runwayId;
    this.apply(new ArrivalRunwayWasChangedEvent(this.eventFor(actor)));
  }

  assignPlannedRunways(runways: PlannedRunways): void {
    assertCanAssignPlannedRunways(this.state.status);

    const system: FlightActor = { id: null, scope: FlightEventScope.System };

    if (runways.departureRunwayId && this.state.departureRunwayId === null) {
      this.state.departureRunwayId = runways.departureRunwayId;
      this.apply(new DepartureRunwayWasChangedEvent(this.eventFor(system)));
    }

    if (runways.arrivalRunwayId && this.state.arrivalRunwayId === null) {
      this.state.arrivalRunwayId = runways.arrivalRunwayId;
      this.apply(new ArrivalRunwayWasChangedEvent(this.eventFor(system)));
    }
  }

  changeDepartureParkingPosition(
    actor: FlightActor,
    parkingPositionId: string,
  ): void {
    assertCanChangeDepartureParkingPosition(this.state.status);

    this.state.departureParkingPositionId = parkingPositionId;
    this.apply(
      new DepartureParkingPositionWasChangedEvent(this.eventFor(actor)),
    );
  }

  changeArrivalParkingPosition(
    actor: FlightActor,
    parkingPositionId: string,
  ): void {
    assertCanChangeArrivalParkingPosition(this.state.status);

    this.state.arrivalParkingPositionId = parkingPositionId;
    this.apply(new ArrivalParkingPositionWasChangedEvent(this.eventFor(actor)));
  }

  isParkedAt(airportId: string): boolean {
    const { status, isDiversionDeclared } = this.state;

    return this.state.airports.some(
      (airport) =>
        airport.id === airportId &&
        mayProposeParkingPositionFromGsx(
          status,
          airport.type,
          isDiversionDeclared,
        ),
    );
  }

  awaitsParkingPositionFromGsx(airportId: string): boolean {
    return this.standAwaitingGsxAt(airportId) !== null;
  }

  fillParkingPositionFromGsx(
    actor: FlightActor,
    airportId: string,
    parkingPositionId: string,
  ): void {
    const stand = this.standAwaitingGsxAt(airportId);
    const event = {
      ...this.eventFor(actor),
      payload: { source: GroundServiceSource.Gsx },
    };

    if (stand === AirportType.Departure) {
      this.state.departureParkingPositionId = parkingPositionId;
      this.apply(new DepartureParkingPositionWasChangedEvent(event));
    }

    if (stand === AirportType.Destination) {
      this.state.arrivalParkingPositionId = parkingPositionId;
      this.apply(new ArrivalParkingPositionWasChangedEvent(event));
    }
  }

  changeServiceType(serviceType: FlightServiceType): void {
    assertCanChangeServiceType(this.state.status);

    this.state.serviceType = serviceType;
  }

  changeTracking(tracking: FlightTracking): void {
    this.state.tracking = tracking;
  }

  cancel(actor: FlightActor, replacementFlightId: string | null): void {
    assertCanCancelFlight(this.state.status);

    const statusAtCancellation = this.state.status;
    this.state.status = FlightStatus.Cancelled;
    this.apply(
      new FlightWasCancelledEvent({
        ...this.eventFor(actor),
        aircraftId: this.state.aircraftId,
        captainId: this.state.captainId,
        airportIds: this.airportIds(),
        statusAtCancellation,
        replacementFlightId,
        payload: { automaticallyCancelled: actor.id === null },
      }),
    );
  }

  private expectStatus(status: FlightStatus, error: StatusError): void {
    if (this.state.status !== status) {
      throw new error();
    }
  }

  private patchTimes(schedule: TimesheetScheduleName, patch: SchedulePatch) {
    const times = this.state.timesheet[schedule];

    for (const time of Object.keys(times) as (keyof FlightTimes)[]) {
      const value = patch[time];

      if (value !== undefined) {
        times[time] = value;
      }
    }
  }

  private standAwaitingGsxAt(
    airportId: string,
  ): AirportType.Departure | AirportType.Destination | null {
    const { status, isDiversionDeclared } = this.state;

    if (
      this.state.departureParkingPositionId === null &&
      airportId === this.airportOfType(AirportType.Departure) &&
      mayFillDepartureParkingPositionFromGsx(status)
    ) {
      return AirportType.Departure;
    }

    if (
      this.state.arrivalParkingPositionId === null &&
      airportId === this.airportOfType(AirportType.Destination) &&
      mayFillArrivalParkingPositionFromGsx(status, isDiversionDeclared)
    ) {
      return AirportType.Destination;
    }

    return null;
  }

  private airportIds(): string[] {
    return this.state.airports.map((airport) => airport.id);
  }

  private landingAirportId(diversionAirportId: string | null): string {
    return this.state.isDiversionDeclared && diversionAirportId !== null
      ? diversionAirportId
      : this.airportOfType(AirportType.Destination);
  }

  private airportOfType(type: AirportType): string {
    const airport = this.state.airports.find(
      (candidate) => candidate.type === type,
    );

    if (!airport) {
      throw new Error(`Flight ${this.state.id} has no ${type} airport.`);
    }

    return airport.id;
  }

  private eventFor(actor: FlightActor): FlightEventPayload {
    return {
      flightId: this.state.id,
      scope: actor.scope,
      actorId: actor.id,
      ...(actor.detail ? { payload: actor.detail } : {}),
    };
  }
}
