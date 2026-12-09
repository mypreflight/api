import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';

export class CloseAbandonedFlightCommand {
  constructor(public readonly flightId: string) {}
}

@CommandHandler(CloseAbandonedFlightCommand)
export class CloseAbandonedFlightHandler implements ICommandHandler<CloseAbandonedFlightCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: CloseAbandonedFlightCommand): Promise<void> {
    const flight = await this.flightsRepository.load(command.flightId);

    flight.closeAutomatically();

    await this.flightsRepository.saveAutomaticClose(flight);
    await this.domainEvents.emitRecordedAsync(flight);
  }
}
