import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PostcardsRepository } from '../../../infra/database/postcard/postcards.repository';
import { PostcardNotFoundError } from '../../../model/postcard/error/postcard.error';
import { assertCanRedrawPostcard } from '../../../model/postcard/policy/postcard.policy';
import { GeneratePostcardCommand } from './generate-postcard.command';
import { CommandBus } from '@nestjs/cqrs';

export class RedrawPostcardCommand {
  constructor(public readonly postcardId: string) {}
}

@CommandHandler(RedrawPostcardCommand)
export class RedrawPostcardHandler implements ICommandHandler<RedrawPostcardCommand> {
  constructor(
    private readonly repository: PostcardsRepository,
    private readonly commandBus: CommandBus,
  ) {}

  async execute(command: RedrawPostcardCommand): Promise<void> {
    const { postcardId } = command;

    const postcard = await this.repository.findById(postcardId);

    if (!postcard) {
      throw new PostcardNotFoundError();
    }

    assertCanRedrawPostcard(postcard.status, postcard.artUuid);

    const generate = new GeneratePostcardCommand(
      postcard.cityId,
      postcard.city.name,
      postcard.city.country,
    );
    await this.commandBus.execute(generate);
  }
}
