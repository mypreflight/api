import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  JwtTokenType,
  JwtUser,
} from '../../../modules/auth/infra/http/request/jwt-user.dto';
import { CannotUseTokenTypeError } from '../../../modules/auth/model/error/auth.error';
import { SessionClient } from '../../../modules/auth/model/session-client.model';

export const JWT_ALGORITHM = 'ES256';

export function toAuthenticatedUser(
  payload: JwtUser,
  expected: JwtTokenType,
): JwtUser {
  if (payload.type !== expected) {
    throw new CannotUseTokenTypeError(payload.type);
  }

  return { ...payload, client: payload.client ?? SessionClient.Web };
}

@Injectable()
export class JwtTokenVerifier {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async verify(token: string, expected: JwtTokenType): Promise<JwtUser> {
    const payload = await this.jwtService.verifyAsync<JwtUser>(token, {
      publicKey: this.config.getOrThrow<string>('JWT_PUBLIC_KEY'),
      algorithms: [JWT_ALGORITHM],
    });

    return toAuthenticatedUser(payload, expected);
  }
}
