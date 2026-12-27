import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import {
  FlightEventScope,
  FlightWasRemovedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { assertCanRemoveFlight } from '../../model/policy/flight.policy';

export class RemoveFlightCommand {
  constructor(
    public readonly flightId: string,
    public readonly initiatorId: string,
  ) {}
}

@CommandHandler(RemoveFlightCommand)
export class RemoveFlightHandler implements ICommandHandler<RemoveFlightCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: RemoveFlightCommand): Promise<void> {
    const { flightId, initiatorId } = command;
    const flight = await this.flightsRepository.load(flightId);

    assertCanRemoveFlight(flight.status);

    await this.flightsRepository.remove(flightId);

    await this.domainEvents.emitAsync(
      new FlightWasRemovedEvent({
        flightId,
        scope: FlightEventScope.Operations,
        actorId: initiatorId,
        aircraftId: flight.aircraftId,
      }),
    );
  }
}
