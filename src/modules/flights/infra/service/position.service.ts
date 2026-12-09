import { Injectable, Logger } from '@nestjs/common';
import {
  FlightIdAndCallsign,
  FlightsRepository,
} from '../database/repository/flights.repository';
import { OnEvent } from '@nestjs/event-emitter';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import {
  FlightEventType,
  FlightPathWasUpdatedEvent,
  FlightWasCancelledEvent,
  LivePositionReceivedEvent,
  OnBlockWasReportedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { FlightStatus } from '../../model/flight.model';
import { statusesWithin } from '../../model/policy/lifecycle.policy';
import { AdsbClient } from '../../../../core/provider/adsb/client/adsb.client';
import { FlightEventScope } from '../../model/event.model';
import { Cron, CronExpression } from '@nestjs/schedule';
import { trimCallsign } from '../../model/mapper/callsign.mapper';
import {
  EVERY_5_MINUTES_SECONDS,
  EVERY_MINUTE_SECONDS,
  ScheduledJobs,
} from '../../../../core/scheduling/scheduled-jobs.service';

const AWAY_FROM_STAND = statusesWithin({
  from: FlightStatus.TaxiingOut,
  until: FlightStatus.OnBlock,
});

@Injectable()
export class PositionService {
  private readonly logger = new Logger(PositionService.name);

  constructor(
    private readonly adsbClient: AdsbClient,
    private readonly flightsRepository: FlightsRepository,
    private readonly domainEvents: DomainEventEmitter,
    private readonly scheduledJobs: ScheduledJobs,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async detectFirstLivePosition(): Promise<void> {
    await this.scheduledJobs.runExclusively(
      'position.detect-first-live-position',
      EVERY_MINUTE_SECONDS,
      async () => {
        const flights =
          await this.flightsRepository.findAwaitingFirstPosition();

        for (const flight of flights) {
          await this.trackFirstPosition(flight);
        }
      },
    );
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async periodicallyBackupFlightPath(): Promise<void> {
    await this.scheduledJobs.runExclusively(
      'position.backup-flight-path',
      EVERY_5_MINUTES_SECONDS,
      async () => {
        const flights = await this.flightsRepository.findAllTrackable();

        for (const flight of flights) {
          await this.trackFirstPosition(flight);
        }
      },
    );
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async trackFlightsAwaitingOffBlock(): Promise<void> {
    await this.scheduledJobs.runExclusively(
      'position.track-awaiting-off-block',
      EVERY_MINUTE_SECONDS,
      async () => {
        const flights = await this.flightsRepository.findAwaitingOffBlock();

        for (const flight of flights) {
          await this.trackFirstPosition(flight);
        }
      },
    );
  }

  @OnEvent(FlightEventType.OnBlockWasReported)
  async storeFlightPathOnFlightEnd(
    event: OnBlockWasReportedEvent,
  ): Promise<void> {
    await this.backUpFlightPath(event.payload.flightId, 'on-block');
  }

  @OnEvent(FlightEventType.FlightWasCancelled)
  async storeFlightPathOnCancellation(
    event: FlightWasCancelledEvent,
  ): Promise<void> {
    const { flightId, statusAtCancellation } = event.payload;

    if (AWAY_FROM_STAND.includes(statusAtCancellation as FlightStatus)) {
      await this.backUpFlightPath(flightId, 'cancellation');
    }
  }

  private async backUpFlightPath(
    flightId: string,
    moment: string,
  ): Promise<void> {
    try {
      const flight = await this.flightsRepository.findById(flightId);
      const callsign = trimCallsign(flight.callsign);

      const track = await this.adsbClient.getTrackHistory(callsign);
      await this.flightsRepository.updateFlightPath(flightId, track);
      this.emitFlightPathWasUpdated(flightId);
    } catch (error) {
      this.logger.warn(
        `Could not back up flight path on ${moment} for flight ${flightId}: ${error}`,
      );
    }
  }

  private async trackFirstPosition(flight: FlightIdAndCallsign): Promise<void> {
    try {
      const callsign = trimCallsign(flight.callsign);
      const track = await this.adsbClient.getTrackHistory(callsign);
      const { isFirstReceipt } = await this.flightsRepository.updateFlightPath(
        flight.id,
        track,
      );

      this.emitFlightPathWasUpdated(flight.id);

      if (isFirstReceipt) {
        this.emitLivePositionReceived(flight.id);
      }
    } catch (error) {
      this.logger.warn(
        `Could not track live position for flight ${flight.id}: ${error}`,
      );
    }
  }

  private emitLivePositionReceived(flightId: string): void {
    this.domainEvents.emit(
      new LivePositionReceivedEvent({
        flightId,
        scope: FlightEventScope.User,
        actorId: null,
      }),
    );
  }

  private emitFlightPathWasUpdated(flightId: string): void {
    this.domainEvents.emit(
      new FlightPathWasUpdatedEvent({
        flightId,
        scope: FlightEventScope.System,
        actorId: null,
      }),
    );
  }
}
