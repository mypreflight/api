import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import {
  JwtTokenType,
  JwtUser,
} from '../../../../modules/auth/infra/http/request/jwt-user.dto';
import { toAuthenticatedUser } from '../jwt-token.verifier';
import { jwtStrategyOptions } from './jwt-strategy.options';

export const REFRESH_TOKEN_STRATEGY = 'jwt-refresh';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  REFRESH_TOKEN_STRATEGY,
) {
  constructor(config: ConfigService) {
    super(jwtStrategyOptions(config));
  }

  validate(payload: JwtUser): JwtUser {
    return toAuthenticatedUser(payload, JwtTokenType.Refresh);
  }
}
