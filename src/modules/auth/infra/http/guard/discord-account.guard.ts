import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard, IAuthModuleOptions } from '@nestjs/passport';
import { Request } from 'express';
import { validateBody } from '../../../../../core/validation/validation.config';
import { LinkDiscordAccountRequest } from '../request/discord-sign-in.dto';
import { DISCORD_ACCOUNT_STRATEGY } from '../strategy/discord-account.strategy';

@Injectable()
export class DiscordAccountGuard extends AuthGuard(DISCORD_ACCOUNT_STRATEGY) {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await validateBody(
      LinkDiscordAccountRequest,
      context.switchToHttp().getRequest<Request>().body,
    );

    return super.canActivate(context) as Promise<boolean>;
  }

  getAuthenticateOptions(): IAuthModuleOptions {
    return { property: 'discordAccount' };
  }
}
