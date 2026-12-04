import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { validateBody } from '../../../../../core/validation/validation.config';
import { RedeemDeviceAuthorizationRequest } from '../request/device-authorization.dto';
import { DEVICE_CODE_STRATEGY } from '../strategy/device-code.strategy';

@Injectable()
export class DeviceCodeAuthGuard extends AuthGuard(DEVICE_CODE_STRATEGY) {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await validateBody(
      RedeemDeviceAuthorizationRequest,
      context.switchToHttp().getRequest<Request>().body,
    );

    return super.canActivate(context) as Promise<boolean>;
  }
}
