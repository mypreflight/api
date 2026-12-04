import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-custom';
import { GoogleIdentity } from '../../../../../core/provider/google/type/google-identity.types';
import { VerifyGoogleAccountQuery } from '../../../application/query/verify-google-account.query';
import { GoogleSignInRequest } from '../request/google-sign-in.dto';

export const GOOGLE_ACCOUNT_STRATEGY = 'google-account';

@Injectable()
export class GoogleAccountStrategy extends PassportStrategy(
  Strategy,
  GOOGLE_ACCOUNT_STRATEGY,
) {
  constructor(private readonly queryBus: QueryBus) {
    super();
  }

  validate(request: Request): Promise<GoogleIdentity> {
    const { idToken } = request.body as GoogleSignInRequest;

    return this.queryBus.execute(new VerifyGoogleAccountQuery(idToken));
  }
}
