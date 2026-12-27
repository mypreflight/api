import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { SkipAuth } from '../../../../../core/http/auth/decorator/skip-auth.decorator';
import { GenericBadRequestResponse } from '../../../../../core/http/response/bad-request.response';
import { UnauthorizedResponse } from '../../../../../core/http/response/unauthorized.response';
import { SignInCommand } from '../../../application/command/sign-in.command';
import { SessionClient } from '../../../model/session-client.model';
import { MapsCodeAuthGuard } from '../guard/maps-code-auth.guard';
import { RedeemMapsAuthorizationRequest } from '../request/maps-authorization.dto';
import { SignInResponse } from '../request/sign-in.dto';
import { VerifiedSignInRequest } from '../request/verified-sign-in.request';

@ApiTags('auth')
@Controller('/api/v1/auth')
export class RedeemMapsAuthorizationAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Collect the tokens of a sign-in to MyPreflight Maps',
    description:
      'Exchanges the code from `POST /api/v1/auth/maps` for MyPreflight Maps tokens. The code is spent by the first ' +
      'try, whether or not the verifier fits.',
  })
  @ApiBody({ type: RedeemMapsAuthorizationRequest })
  @ApiOkResponse({ type: SignInResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @SkipAuth()
  @UseGuards(MapsCodeAuthGuard)
  @Post('/maps/token')
  @HttpCode(HttpStatus.OK)
  async run(@Req() request: VerifiedSignInRequest): Promise<SignInResponse> {
    return this.commandBus.execute(
      new SignInCommand(request.user, SessionClient.Maps),
    );
  }
}
