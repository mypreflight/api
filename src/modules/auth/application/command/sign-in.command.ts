import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { GetUserDto } from '../../../users/infra/http/request/get-user.dto';
import { SessionService } from '../../infra/service/session.service';
import { SignInResponse } from '../../infra/http/request/sign-in.dto';
import { SessionClient } from '../../model/session-client.model';

export class SignInCommand {
  constructor(
    public readonly user: GetUserDto,
    public readonly client: SessionClient = SessionClient.Web,
    public readonly deviceName: string | null = null,
  ) {}
}

@CommandHandler(SignInCommand)
export class SignInHandler implements ICommandHandler<SignInCommand> {
  constructor(private readonly sessionService: SessionService) {}

  async execute(command: SignInCommand): Promise<SignInResponse> {
    const { user, client, deviceName } = command;

    return this.sessionService.open(user, client, deviceName);
  }
}
