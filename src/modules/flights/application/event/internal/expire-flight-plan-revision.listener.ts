import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  FlightEventType,
  FlightLifecycleEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { FlightPlanRevisionsRepository } from '../../../infra/database/repository/flight-plan-revisions.repository';

@Injectable()
export class ExpireFlightPlanRevisionListener {
  constructor(private readonly revisions: FlightPlanRevisionsRepository) {}

  @OnEvent(FlightEventType.OffBlockWasReported)
  @OnEvent(FlightEventType.FlightWasCancelled)
  @OnEvent(FlightEventType.FlightWasClosed)
  async onFlightLeftPlanning(event: FlightLifecycleEvent): Promise<void> {
    await this.revisions.expirePending(event.payload.flightId);
  }
}
