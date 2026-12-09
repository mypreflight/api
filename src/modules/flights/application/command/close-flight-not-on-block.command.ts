import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { DiversionRepository } from '../../infra/database/repository/diversion.repository';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';

export class CloseFlightNotOnBlockCommand {
  constructor(public readonly flightId: string) {}
}

@CommandHandler(CloseFlightNotOnBlockCommand)
export class CloseFlightNotOnBlockHandler implements ICommandHandler<CloseFlightNotOnBlockCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly diversionRepository: DiversionRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: CloseFlightNotOnBlockCommand): Promise<void> {
    const { flightId } = command;
    const flight = await this.flightsRepository.load(flightId);

    const diversionAirportId = flight.isDiverted
      ? (await this.diversionRepository.get(flightId)).airport.id
      : null;

    flight.closeBeforeOnBlock(diversionAirportId);

    await this.flightsRepository.saveAutomaticClose(flight);
    await this.domainEvents.emitRecordedAsync(flight);
  }
}
