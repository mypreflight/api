import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DeviceAuthorizationRepository } from '../../infra/database/repository/device-authorization.repository';
import { UsersRepository } from '../../../users/infra/database/repository/users.repository';
import { GetUserDto } from '../../../users/infra/http/request/get-user.dto';
import { SessionClient } from '../../model/session-client.model';
import { DeviceAuthorizationStatus } from '../../model/device-authorization.model';
import { hashDeviceCode } from '../../model/calculation/device-code.calculation';
import {
  DeviceAuthorizationDeniedError,
  DeviceAuthorizationNotFoundError,
} from '../../model/error/auth.error';

export class RedeemDeviceAuthorizationCommand {
  constructor(public readonly deviceCode: string) {}
}

export type DeviceSignIn =
  | { status: DeviceAuthorizationStatus.Pending }
  | {
      status: DeviceAuthorizationStatus.Approved;
      user: GetUserDto;
      client: SessionClient;
      deviceName: string | null;
    };

@CommandHandler(RedeemDeviceAuthorizationCommand)
export class RedeemDeviceAuthorizationHandler implements ICommandHandler<RedeemDeviceAuthorizationCommand> {
  constructor(
    private readonly deviceAuthorizations: DeviceAuthorizationRepository,
    private readonly users: UsersRepository,
  ) {}

  async execute(
    command: RedeemDeviceAuthorizationCommand,
  ): Promise<DeviceSignIn> {
    const authorization =
      await this.deviceAuthorizations.findLiveByDeviceCodeHash(
        hashDeviceCode(command.deviceCode),
      );

    if (authorization === null) {
      throw new DeviceAuthorizationNotFoundError();
    }

    if (authorization.status === DeviceAuthorizationStatus.Pending) {
      return { status: DeviceAuthorizationStatus.Pending };
    }

    const removed = await this.deviceAuthorizations.removeWithStatus(
      authorization.id,
      authorization.status,
    );

    if (removed === 0) {
      throw new DeviceAuthorizationNotFoundError();
    }

    if (authorization.status === DeviceAuthorizationStatus.Denied) {
      throw new DeviceAuthorizationDeniedError();
    }

    if (authorization.userId === null) {
      throw new DeviceAuthorizationNotFoundError();
    }

    return {
      status: DeviceAuthorizationStatus.Approved,
      user: await this.users.findById(authorization.userId),
      client: authorization.client,
      deviceName: authorization.deviceName,
    };
  }
}
