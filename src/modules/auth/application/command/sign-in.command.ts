import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { GetUserDto } from '../../../users/infra/http/request/get-user.dto';
import { SessionService } from '../../infra/service/session.service';
import { SignInResponse } from '../../infra/http/request/sign-in.dto';

export class SignInCommand {
  constructor(public readonly user: GetUserDto) {}
}

@CommandHandler(SignInCommand)
export class SignInHandler implements ICommandHandler<SignInCommand> {
  constructor(private readonly sessionService: SessionService) {}

  async execute(command: SignInCommand): Promise<SignInResponse> {
    return this.sessionService.open(command.user);
  }
}
