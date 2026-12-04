import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { createValidationPipe } from '../../../../../core/validation/validation.config';
import { SignInRequest } from '../request/sign-in.dto';
import { LOCAL_STRATEGY } from '../strategy/local.strategy';

@Injectable()
export class LocalAuthGuard extends AuthGuard(LOCAL_STRATEGY) {
  private readonly validation = createValidationPipe();

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    request.body = await this.validation.transform(request.body, {
      type: 'body',
      metatype: SignInRequest,
    });

    return super.canActivate(context) as Promise<boolean>;
  }
}
