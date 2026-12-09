import { randomUUID } from 'node:crypto';
import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import { DomainEventEmitter } from '../../../../../core/domain/events/domain-event-emitter';
import {
  FlightEventScope,
  ReplacementFlightWasScheduledEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { JwtUser } from '../../../../auth/infra/http/request/jwt-user.dto';
import { UserRole } from '../../../../users/model/user-role.model';
import { Flight } from '../../../model/aggregate/flight.aggregate';
import { FlightActor } from '../../../model/flight.model';
import {
  FlightCancellationReason,
  FlightCanceller,
} from '../../../model/flight-cancellation.model';
import {
  assertCanCancelFlight,
  assertCanFlyAgain,
  assertMayCancelFlight,
} from '../../../model/policy/cancellation.policy';

export class CancelFlightCommand {
  constructor(
    public readonly flightId: string,
    public readonly canceller: JwtUser | null,
    public readonly reason: FlightCancellationReason,
    public readonly note: string | null,
    public readonly flyAgain: boolean,
  ) {}
}

@CommandHandler(CancelFlightCommand)
export class CancelFlightHandler implements ICommandHandler<CancelFlightCommand> {
  private readonly logger = new Logger(CancelFlightHandler.name);

  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: CancelFlightCommand): Promise<void> {
    const { flightId, canceller, reason, note, flyAgain } = command;
    const flight = await this.flightsRepository.load(flightId);

    const cancelledBy = this.cancellerOf(flight, canceller);
    assertCanCancelFlight(flight.status);
    if (flyAgain) {
      assertCanFlyAgain(flight.isPlannedByOperations);
    }

    const actor = this.actorFor(cancelledBy, canceller);
    const statusAtCancellation = flight.status;
    const replacementFlightId = flyAgain ? randomUUID() : null;

    flight.cancel(actor, replacementFlightId);

    await this.flightsRepository.cancel(flight, {
      reason,
      note,
      statusAtCancellation,
      cancelledBy,
      cancellerId: actor.id,
      replacementFlightId,
    });
    await this.domainEvents.emitRecordedAsync(flight);

    if (replacementFlightId) {
      await this.announceReplacement(flight, replacementFlightId, actor);
    }
  }

  private cancellerOf(
    flight: Flight,
    canceller: JwtUser | null,
  ): FlightCanceller {
    if (canceller === null) {
      return FlightCanceller.System;
    }

    const isCaptain = flight.captainId === canceller.sub;
    const isOperations = canceller.role === UserRole.Operations.toLowerCase();
    assertMayCancelFlight(isCaptain, isOperations);

    return isCaptain ? FlightCanceller.Pilot : FlightCanceller.Operations;
  }

  private actorFor(
    cancelledBy: FlightCanceller,
    canceller: JwtUser | null,
  ): FlightActor {
    return {
      id: canceller?.sub ?? null,
      scope:
        cancelledBy === FlightCanceller.Pilot
          ? FlightEventScope.User
          : FlightEventScope.Operations,
    };
  }

  private async announceReplacement(
    flight: Flight,
    replacementFlightId: string,
    actor: FlightActor,
  ): Promise<void> {
    const scheduled = new ReplacementFlightWasScheduledEvent({
      flightId: replacementFlightId,
      scope: actor.scope,
      actorId: actor.id,
      aircraftId: flight.aircraftId,
      payload: { cancelledFlightId: flight.id },
    });

    try {
      await this.domainEvents.emitAsync(scheduled);
    } catch (error) {
      this.logger.error(
        `Could not prepare replacement flight ${replacementFlightId}: ${error}`,
      );
    }
  }
}
