import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { mapsOrigin } from '../../../../core/http/cors/cors.config';
import { randomToken, sha256Hex } from '../../../../core/utils/crypto';
import { MapsAuthorizationRepository } from '../../infra/database/repository/maps-authorization.repository';
import {
  MAPS_AUTHORIZATION_LIFETIME_SECONDS,
  MAPS_SIGN_IN_CALLBACK_PATH,
  MapsAuthorizationStart,
} from '../../model/maps-authorization.model';

export class StartMapsAuthorizationCommand {
  constructor(
    public readonly userId: string,
    public readonly codeChallenge: string,
  ) {}
}

@CommandHandler(StartMapsAuthorizationCommand)
export class StartMapsAuthorizationHandler implements ICommandHandler<StartMapsAuthorizationCommand> {
  constructor(
    private readonly mapsAuthorizations: MapsAuthorizationRepository,
  ) {}

  async execute(
    command: StartMapsAuthorizationCommand,
  ): Promise<MapsAuthorizationStart> {
    await this.mapsAuthorizations.removeExpired();

    const code = randomToken(32);

    await this.mapsAuthorizations.create({
      codeHash: sha256Hex(code),
      codeChallenge: command.codeChallenge,
      userId: command.userId,
      expiresAt: new Date(
        Date.now() + MAPS_AUTHORIZATION_LIFETIME_SECONDS * 1000,
      ),
    });

    return {
      code,
      redirectUri: `${mapsOrigin}${MAPS_SIGN_IN_CALLBACK_PATH}`,
      expiresIn: MAPS_AUTHORIZATION_LIFETIME_SECONDS,
    };
  }
}
