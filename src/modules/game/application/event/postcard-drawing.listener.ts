import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CommandBus } from '@nestjs/cqrs';
import {
  PostcardDrawingWasRequestedEvent,
  PostcardEventType,
} from '../../../../core/domain/events/dto/postcard.event';
import { GeneratePostcardCommand } from '../command/postcard/generate-postcard.command';
import { getErrorMessage } from '../../../../core/utils/error-message';

@Injectable()
export class PostcardDrawingListener {
  private readonly logger = new Logger(PostcardDrawingListener.name);

  constructor(private readonly commandBus: CommandBus) {}

  @OnEvent(PostcardEventType.PostcardDrawingWasRequested)
  async onDrawingWasRequested(
    event: PostcardDrawingWasRequestedEvent,
  ): Promise<void> {
    const { cityId, name, country } = event.payload;

    const command = new GeneratePostcardCommand(cityId, name, country);

    try {
      await this.commandBus.execute(command);
    } catch (error) {
      this.logger.error(
        `Could not draw a postcard for ${name}: ${getErrorMessage(error)}`,
      );
    }
  }
}
