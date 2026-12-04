import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard, IAuthModuleOptions } from '@nestjs/passport';
import { Request } from 'express';
import { validateBody } from '../../../../../core/validation/validation.config';
import { GoogleSignInRequest } from '../request/google-sign-in.dto';
import { GOOGLE_ACCOUNT_STRATEGY } from '../strategy/google-account.strategy';

@Injectable()
export class GoogleAccountGuard extends AuthGuard(GOOGLE_ACCOUNT_STRATEGY) {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await validateBody(
      GoogleSignInRequest,
      context.switchToHttp().getRequest<Request>().body,
    );

    return super.canActivate(context) as Promise<boolean>;
  }

  getAuthenticateOptions(): IAuthModuleOptions {
    return { property: 'googleAccount' };
  }
}
