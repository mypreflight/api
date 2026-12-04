import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy } from 'passport-custom';
import {
  DeviceSignIn,
  RedeemDeviceAuthorizationCommand,
} from '../../../application/command/redeem-device-authorization.command';
import { RedeemDeviceAuthorizationRequest } from '../request/device-authorization.dto';

export const DEVICE_CODE_STRATEGY = 'device-code';

@Injectable()
export class DeviceCodeStrategy extends PassportStrategy(
  Strategy,
  DEVICE_CODE_STRATEGY,
) {
  constructor(private readonly commandBus: CommandBus) {
    super();
  }

  validate(request: Request): Promise<DeviceSignIn> {
    const { deviceCode } = request.body as RedeemDeviceAuthorizationRequest;

    return this.commandBus.execute(
      new RedeemDeviceAuthorizationCommand(deviceCode),
    );
  }
}
