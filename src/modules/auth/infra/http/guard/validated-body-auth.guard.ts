import { ExecutionContext, Injectable, mixin, Type } from '@nestjs/common';
import { AuthGuard, IAuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { createValidationPipe } from '../../../../../core/validation/validation.config';

export function ValidatedBodyAuthGuard(
  strategy: string,
  body: Type,
): Type<IAuthGuard> {
  @Injectable()
  class ValidatedBodyGuard extends AuthGuard(strategy) {
    private readonly validation = createValidationPipe();

    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest<Request>();

      request.body = await this.validation.transform(request.body, {
        type: 'body',
        metatype: body,
      });

      return super.canActivate(context) as Promise<boolean>;
    }
  }

  return mixin(ValidatedBodyGuard);
}
