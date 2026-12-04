import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-custom';
import { GetUserDto } from '../../../../users/infra/http/request/get-user.dto';
import { VerifyGoogleSignInQuery } from '../../../application/query/verify-google-sign-in.query';
import { GoogleSignInRequest } from '../request/google-sign-in.dto';

export const GOOGLE_STRATEGY = 'google';

@Injectable()
export class GoogleStrategy extends PassportStrategy(
  Strategy,
  GOOGLE_STRATEGY,
) {
  constructor(private readonly queryBus: QueryBus) {
    super();
  }

  validate(request: Request): Promise<GetUserDto> {
    const { idToken } = request.body as GoogleSignInRequest;

    return this.queryBus.execute(new VerifyGoogleSignInQuery(idToken));
  }
}
