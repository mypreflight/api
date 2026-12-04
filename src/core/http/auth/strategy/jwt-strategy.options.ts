import { ConfigService } from '@nestjs/config';
import { ExtractJwt, StrategyOptionsWithoutRequest } from 'passport-jwt';
import { JWT_ALGORITHM } from '../jwt-token.verifier';

export const extractBearerToken = ExtractJwt.fromAuthHeaderAsBearerToken();

export function jwtStrategyOptions(
  config: ConfigService,
): StrategyOptionsWithoutRequest {
  return {
    jwtFromRequest: extractBearerToken,
    secretOrKey: config.getOrThrow<string>('JWT_PUBLIC_KEY'),
    algorithms: [JWT_ALGORITHM],
    ignoreExpiration: false,
  };
}
