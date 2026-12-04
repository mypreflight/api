import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBody,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { SkipAuth } from '../../../../../core/http/auth/decorator/skip-auth.decorator';
import { GenericBadRequestResponse } from '../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../core/http/response/not-found.response';
import { SignInCommand } from '../../../application/command/sign-in.command';
import { DeviceCodeAuthGuard } from '../guard/device-code-auth.guard';
import { DeviceSignInRequest } from '../request/verified-sign-in.request';
import {
  DeviceAuthorizationPending,
  DeviceAuthorizationStatus,
} from '../../../model/device-authorization.model';
import { RedeemDeviceAuthorizationRequest } from '../request/device-authorization.dto';
import { SignInResponse } from '../request/sign-in.dto';

@ApiTags('auth')
@Controller('/api/v1/auth')
export class RedeemDeviceAuthorizationAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Collect the tokens of an approved device sign-in',
    description:
      'Answers `202` until the user decides, then `200` with Transponder tokens once. ' +
      'A declined sign-in answers `403` once; after that, and after the codes expire, it answers `404`.',
  })
  @ApiBody({ type: RedeemDeviceAuthorizationRequest })
  @ApiOkResponse({ type: SignInResponse })
  @ApiAcceptedResponse({ type: DeviceAuthorizationPending })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @SkipAuth()
  @UseGuards(DeviceCodeAuthGuard)
  @Post('/device/token')
  @HttpCode(HttpStatus.OK)
  async run(
    @Req() request: DeviceSignInRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SignInResponse | DeviceAuthorizationPending> {
    const signIn = request.user;

    if (signIn.status === DeviceAuthorizationStatus.Pending) {
      response.status(HttpStatus.ACCEPTED);

      return { status: signIn.status };
    }

    return this.commandBus.execute(
      new SignInCommand(signIn.user, signIn.client, signIn.deviceName),
    );
  }
}
