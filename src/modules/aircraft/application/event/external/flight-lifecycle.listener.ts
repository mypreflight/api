import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  FlightEventType,
  FlightWasCreatedEvent,
  PilotCheckedInEvent,
  OffBlockWasReportedEvent,
  OnBlockWasReportedEvent,
  FlightWasClosedEvent,
  FlightWasCancelledEvent,
  FlightWasRemovedEvent,
  ReplacementFlightWasScheduledEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { QueryBus } from '@nestjs/cqrs';
import { AircraftRepository } from '../../../infra/database/repository/aircraft.repository';
import { AircraftState } from '../../../model/aircraft.model';
import { aircraftStateFrom } from '../../../model/calculation/aircraft-state.calculation';
import { GetAircraftFlightHistoryQuery } from '../../../../flights/application/query/get-aircraft-flight-history.query';
import { GetArrivalParkingPositionQuery } from '../../../../flights/application/query/get-arrival-parking-position.query';

@Injectable()
export class FlightLifecycleListener {
  constructor(
    private readonly aircraftRepository: AircraftRepository,
    private readonly queryBus: QueryBus,
  ) {}

  @OnEvent(FlightEventType.FlightWasCreated)
  @OnEvent(FlightEventType.ReplacementFlightWasScheduled)
  async onFlightWasCreated(
    event: FlightWasCreatedEvent | ReplacementFlightWasScheduledEvent,
  ): Promise<void> {
    await this.aircraftRepository.updateState(
      event.payload.aircraftId,
      AircraftState.Planned,
    );
  }

  @OnEvent(FlightEventType.PilotCheckedIn)
  async onPilotCheckedIn(event: PilotCheckedInEvent): Promise<void> {
    await this.aircraftRepository.updateState(
      event.payload.aircraftId,
      AircraftState.CheckedIn,
    );
  }

  @OnEvent(FlightEventType.FlightWasCancelled)
  async onFlightWasCancelled(event: FlightWasCancelledEvent): Promise<void> {
    await this.aircraftRepository.updateState(
      event.payload.aircraftId,
      AircraftState.Idle,
    );
  }

  @OnEvent(FlightEventType.FlightWasRemoved)
  async onFlightWasRemoved(event: FlightWasRemovedEvent): Promise<void> {
    const { aircraftId } = event.payload;
    const remainingFlightsQuery = new GetAircraftFlightHistoryQuery(aircraftId);
    const { flights } = await this.queryBus.execute(remainingFlightsQuery);

    await this.aircraftRepository.updateState(
      aircraftId,
      aircraftStateFrom(flights.map(({ status }) => status)),
    );
  }

  @OnEvent(FlightEventType.OffBlockWasReported)
  async onOffBlockWasReported(event: OffBlockWasReportedEvent): Promise<void> {
    await this.aircraftRepository.updateState(
      event.payload.aircraftId,
      AircraftState.Cruise,
    );
  }

  @OnEvent(FlightEventType.OnBlockWasReported)
  async onOnBlockWasReported(event: OnBlockWasReportedEvent): Promise<void> {
    const { aircraftId, flightId, landingAirportId } = event.payload;

    await this.aircraftRepository.updateState(aircraftId, AircraftState.Idle);
    await this.parkAtArrival(aircraftId, flightId, landingAirportId);
  }

  @OnEvent(FlightEventType.FlightWasClosed)
  async onFlightWasClosed(event: FlightWasClosedEvent): Promise<void> {
    const { aircraftId, flightId, closedBeforeOnBlock } = event.payload;

    await this.aircraftRepository.updateState(aircraftId, AircraftState.Idle);

    if (closedBeforeOnBlock) {
      await this.parkAtArrival(
        aircraftId,
        flightId,
        closedBeforeOnBlock.landingAirportId,
      );
    }
  }

  private async parkAtArrival(
    aircraftId: string,
    flightId: string,
    landingAirportId: string,
  ): Promise<void> {
    const arrivalParkingPositionQuery = new GetArrivalParkingPositionQuery(
      flightId,
    );
    const arrivalParkingPositionId = await this.queryBus.execute(
      arrivalParkingPositionQuery,
    );

    await this.aircraftRepository.updateLastLocation(
      aircraftId,
      landingAirportId,
      arrivalParkingPositionId,
      new Date(),
    );
  }
}
