import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorator/skip-auth.decorator';
import { USES_REFRESH_TOKEN_KEY } from '../decorator/uses-refresh-token.decorator';
import { JwtTokenType } from '../../../../modules/auth/infra/http/request/jwt-user.dto';
import { CannotUseTokenTypeError } from '../../../../modules/auth/model/error/auth.error';
import { JwtTokenVerifier } from '../jwt-token.verifier';

@Injectable()
export class JwtTokenGuard implements CanActivate {
  constructor(
    private readonly verifier: JwtTokenVerifier,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      targets,
    );
    const usesRefreshToken = this.reflector.getAllAndOverride<boolean>(
      USES_REFRESH_TOKEN_KEY,
      targets,
    );
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      if (isPublic) {
        return true;
      }
      throw new UnauthorizedException();
    }

    try {
      // 💡 We're assigning the payload to the request object here
      // so that we can access it in our route handlers
      request['user'] = await this.verifier.verify(
        token,
        usesRefreshToken ? JwtTokenType.Refresh : JwtTokenType.Access,
      );
    } catch (e: any) {
      if (e instanceof CannotUseTokenTypeError) {
        throw e;
      }

      throw new UnauthorizedException();
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
