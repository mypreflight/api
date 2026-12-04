import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { validateBody } from '../../../../../core/validation/validation.config';
import { SignInRequest } from '../request/sign-in.dto';
import { LOCAL_STRATEGY } from '../strategy/local.strategy';

@Injectable()
export class LocalAuthGuard extends AuthGuard(LOCAL_STRATEGY) {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await validateBody(
      SignInRequest,
      context.switchToHttp().getRequest<Request>().body,
    );

    return super.canActivate(context) as Promise<boolean>;
  }
}
