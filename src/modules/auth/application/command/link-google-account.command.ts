import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../../users/infra/database/repository/users.repository';
import { GoogleIdentity } from '../../../../core/provider/google/type/google-identity.types';

export class LinkGoogleAccountCommand {
  constructor(
    public readonly userId: string,
    public readonly identity: GoogleIdentity,
  ) {}
}

@CommandHandler(LinkGoogleAccountCommand)
export class LinkGoogleAccountHandler implements ICommandHandler<LinkGoogleAccountCommand> {
  constructor(private readonly users: UsersRepository) {}

  async execute(command: LinkGoogleAccountCommand): Promise<void> {
    const { userId, identity } = command;

    await this.users.linkGoogleAccount(
      userId,
      identity.googleId,
      identity.email,
    );
  }
}
