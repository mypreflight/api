import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-custom';
import { GetUserDto } from '../../../../users/infra/http/request/get-user.dto';
import { RedeemMapsAuthorizationCommand } from '../../../application/command/redeem-maps-authorization.command';
import { RedeemMapsAuthorizationRequest } from '../request/maps-authorization.dto';

export const MAPS_CODE_STRATEGY = 'maps-code';

@Injectable()
export class MapsCodeStrategy extends PassportStrategy(
  Strategy,
  MAPS_CODE_STRATEGY,
) {
  constructor(private readonly commandBus: CommandBus) {
    super();
  }

  validate(request: Request): Promise<GetUserDto> {
    const { code, codeVerifier } =
      request.body as RedeemMapsAuthorizationRequest;

    return this.commandBus.execute(
      new RedeemMapsAuthorizationCommand(code, codeVerifier),
    );
  }
}
