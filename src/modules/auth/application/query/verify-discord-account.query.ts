import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DiscordIdentityClient } from '../../../../core/provider/discord/client/discord-identity.client';
import {
  DiscordAuthorization,
  DiscordIdentity,
} from '../../../../core/provider/discord/types/discord-identity.types';

export type DiscordAccount = {
  authorization: DiscordAuthorization;
  identity: DiscordIdentity;
};

export class VerifyDiscordAccountQuery {
  constructor(
    public readonly code: string,
    public readonly redirectUri: string,
    public readonly codeVerifier: string,
  ) {}
}

@QueryHandler(VerifyDiscordAccountQuery)
export class VerifyDiscordAccountHandler implements IQueryHandler<VerifyDiscordAccountQuery> {
  constructor(private readonly discordIdentityClient: DiscordIdentityClient) {}

  async execute(query: VerifyDiscordAccountQuery): Promise<DiscordAccount> {
    const { code, redirectUri, codeVerifier } = query;

    const authorization = await this.discordIdentityClient.exchangeCode(
      code,
      redirectUri,
      codeVerifier,
    );
    const identity = await this.discordIdentityClient.getCurrentUser(
      authorization.accessToken,
    );

    return { authorization, identity };
  }
}
