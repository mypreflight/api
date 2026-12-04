import { Injectable } from '@nestjs/common';
import { DiscordAuthorizationRequest } from '../request/discord-sign-in.dto';
import { DISCORD_STRATEGY } from '../strategy/discord.strategy';
import { ValidatedBodyAuthGuard } from './validated-body-auth.guard';

@Injectable()
export class DiscordAuthGuard extends ValidatedBodyAuthGuard(
  DISCORD_STRATEGY,
  DiscordAuthorizationRequest,
) {}
