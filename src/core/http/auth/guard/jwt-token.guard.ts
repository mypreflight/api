import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorator/skip-auth.decorator';
import { USES_REFRESH_TOKEN_KEY } from '../decorator/uses-refresh-token.decorator';
import { ACCESS_TOKEN_STRATEGY } from '../strategy/jwt-access.strategy';
import { REFRESH_TOKEN_STRATEGY } from '../strategy/jwt-refresh.strategy';
import { extractBearerToken } from '../strategy/jwt-strategy.options';

@Injectable()
export class AccessTokenGuard extends AuthGuard(ACCESS_TOKEN_STRATEGY) {}

@Injectable()
export class RefreshTokenGuard extends AuthGuard(REFRESH_TOKEN_STRATEGY) {}

@Injectable()
export class JwtTokenGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly accessTokenGuard: AccessTokenGuard,
    private readonly refreshTokenGuard: RefreshTokenGuard,
  ) {}

  canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      targets,
    );
    const usesRefreshToken = this.reflector.getAllAndOverride<boolean>(
      USES_REFRESH_TOKEN_KEY,
      targets,
    );
    const request = context.switchToHttp().getRequest<Request>();

    if (isPublic && extractBearerToken(request) === null) {
      return Promise.resolve(true);
    }

    const guard = usesRefreshToken
      ? this.refreshTokenGuard
      : this.accessTokenGuard;

    return guard.canActivate(context) as Promise<boolean>;
  }
}
