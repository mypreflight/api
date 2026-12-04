import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { validateBody } from '../../../../../core/validation/validation.config';
import { DiscordAuthorizationRequest } from '../request/discord-sign-in.dto';
import { DISCORD_STRATEGY } from '../strategy/discord.strategy';

@Injectable()
export class DiscordAuthGuard extends AuthGuard(DISCORD_STRATEGY) {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await validateBody(
      DiscordAuthorizationRequest,
      context.switchToHttp().getRequest<Request>().body,
    );

    return super.canActivate(context) as Promise<boolean>;
  }
}
