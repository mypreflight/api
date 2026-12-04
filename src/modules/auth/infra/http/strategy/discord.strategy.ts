import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-custom';
import { GetUserDto } from '../../../../users/infra/http/request/get-user.dto';
import { VerifyDiscordSignInQuery } from '../../../application/query/verify-discord-sign-in.query';
import { DiscordAuthorizationRequest } from '../request/discord-sign-in.dto';

export const DISCORD_STRATEGY = 'discord';

@Injectable()
export class DiscordStrategy extends PassportStrategy(
  Strategy,
  DISCORD_STRATEGY,
) {
  constructor(private readonly queryBus: QueryBus) {
    super();
  }

  validate(request: Request): Promise<GetUserDto> {
    const { code, redirectUri, codeVerifier } =
      request.body as DiscordAuthorizationRequest;

    return this.queryBus.execute(
      new VerifyDiscordSignInQuery(code, redirectUri, codeVerifier),
    );
  }
}
