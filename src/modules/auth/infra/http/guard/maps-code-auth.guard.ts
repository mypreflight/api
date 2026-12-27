import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { validateBody } from '../../../../../core/validation/validation.config';
import { RedeemMapsAuthorizationRequest } from '../request/maps-authorization.dto';
import { MAPS_CODE_STRATEGY } from '../strategy/maps-code.strategy';

@Injectable()
export class MapsCodeAuthGuard extends AuthGuard(MAPS_CODE_STRATEGY) {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await validateBody(
      RedeemMapsAuthorizationRequest,
      context.switchToHttp().getRequest<Request>().body,
    );

    return super.canActivate(context) as Promise<boolean>;
  }
}
