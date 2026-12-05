import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../../users/infra/database/repository/users.repository';
import { GetUserDto } from '../../../users/infra/http/request/get-user.dto';
import { DiscordIdentityClient } from '../../../../core/provider/discord/client/discord-identity.client';
import { DiscordAccountNotLinkedError } from '../../model/error/discord-auth.error';
import { UserRole } from '../../../users/model/user-role.model';

export class VerifyDiscordSignInQuery {
  constructor(
    public readonly code: string,
    public readonly redirectUri: string,
    public readonly codeVerifier: string,
  ) {}
}

@QueryHandler(VerifyDiscordSignInQuery)
export class VerifyDiscordSignInHandler implements IQueryHandler<VerifyDiscordSignInQuery> {
  constructor(
    private readonly users: UsersRepository,
    private readonly discordIdentityClient: DiscordIdentityClient,
  ) {}

  async execute(query: VerifyDiscordSignInQuery): Promise<GetUserDto> {
    const { code, redirectUri, codeVerifier } = query;

    const authorization = await this.discordIdentityClient.exchangeCode(
      code,
      redirectUri,
      codeVerifier,
    );
    const identity = await this.discordIdentityClient.getCurrentUser(
      authorization.accessToken,
    );
    const user = await this.users.findByDiscordId(identity.discordId);

    if (user === null || user.role !== UserRole.CabinCrew) {
      throw new DiscordAccountNotLinkedError();
    }

    return user;
  }
}
