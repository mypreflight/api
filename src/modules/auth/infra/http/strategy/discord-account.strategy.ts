import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-custom';
import {
  DiscordAccount,
  VerifyDiscordAccountQuery,
} from '../../../application/query/verify-discord-account.query';
import { DiscordAuthorizationRequest } from '../request/discord-sign-in.dto';

export const DISCORD_ACCOUNT_STRATEGY = 'discord-account';

@Injectable()
export class DiscordAccountStrategy extends PassportStrategy(
  Strategy,
  DISCORD_ACCOUNT_STRATEGY,
) {
  constructor(private readonly queryBus: QueryBus) {
    super();
  }

  validate(request: Request): Promise<DiscordAccount> {
    const { code, redirectUri, codeVerifier } =
      request.body as DiscordAuthorizationRequest;

    return this.queryBus.execute(
      new VerifyDiscordAccountQuery(code, redirectUri, codeVerifier),
    );
  }
}
