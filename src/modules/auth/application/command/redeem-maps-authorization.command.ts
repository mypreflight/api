import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { sha256Base64Url, sha256Hex } from '../../../../core/utils/crypto';
import { UsersRepository } from '../../../users/infra/database/repository/users.repository';
import { GetUserDto } from '../../../users/infra/http/request/get-user.dto';
import { MapsAuthorizationRepository } from '../../infra/database/repository/maps-authorization.repository';
import { InvalidMapsAuthorizationError } from '../../model/error/auth.error';

export class RedeemMapsAuthorizationCommand {
  constructor(
    public readonly code: string,
    public readonly codeVerifier: string,
  ) {}
}

@CommandHandler(RedeemMapsAuthorizationCommand)
export class RedeemMapsAuthorizationHandler implements ICommandHandler<RedeemMapsAuthorizationCommand> {
  constructor(
    private readonly mapsAuthorizations: MapsAuthorizationRepository,
    private readonly users: UsersRepository,
  ) {}

  async execute(command: RedeemMapsAuthorizationCommand): Promise<GetUserDto> {
    const authorization = await this.mapsAuthorizations.findLiveByCodeHash(
      sha256Hex(command.code),
    );

    if (authorization === null) {
      throw new InvalidMapsAuthorizationError();
    }

    // Spent before the verifier is checked, so a code can't be guessed at twice.
    const removed = await this.mapsAuthorizations.remove(authorization.id);

    if (
      removed === 0 ||
      sha256Base64Url(command.codeVerifier) !== authorization.codeChallenge
    ) {
      throw new InvalidMapsAuthorizationError();
    }

    return this.users.findById(authorization.userId);
  }
}
