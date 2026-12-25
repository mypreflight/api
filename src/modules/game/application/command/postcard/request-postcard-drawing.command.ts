import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { v4 } from 'uuid';
import { PostcardsRepository } from '../../../infra/database/postcard/postcards.repository';
import { DomainEventEmitter } from '../../../../../core/domain/events/domain-event-emitter';
import { PostcardDrawingWasRequestedEvent } from '../../../../../core/domain/events/dto/postcard.event';

export class RequestPostcardDrawingCommand {
  constructor(public readonly cityId: string) {}
}

/**
 * Has the city's postcard drawn in the background, unless a drawing was ever
 * started. A failed one is Operations' to retry, because the generator may
 * refuse the name for good.
 */
@CommandHandler(RequestPostcardDrawingCommand)
export class RequestPostcardDrawingHandler implements ICommandHandler<RequestPostcardDrawingCommand> {
  constructor(
    private readonly repository: PostcardsRepository,
    private readonly eventEmitter: DomainEventEmitter,
  ) {}

  async execute(command: RequestPostcardDrawingCommand): Promise<void> {
    const { cityId } = command;

    await this.repository.claimForCity(v4(), cityId);
    const city = await this.repository.startFirstDrawing(cityId, v4());

    if (city === null) {
      return;
    }

    const event = new PostcardDrawingWasRequestedEvent({
      cityId: city.id,
      name: city.name,
      country: city.country,
    });
    this.eventEmitter.emit(event);
  }
}
