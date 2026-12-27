import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthorizedRequest } from '../../../../../core/http/request/authorized.request';
import { GenericBadRequestResponse } from '../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../core/http/response/forbidden.response';
import { UnauthorizedResponse } from '../../../../../core/http/response/unauthorized.response';
import { StartMapsAuthorizationCommand } from '../../../application/command/start-maps-authorization.command';
import { MapsAuthorizationStart } from '../../../model/maps-authorization.model';
import { StartMapsAuthorizationRequest } from '../request/maps-authorization.dto';

@ApiTags('auth')
@Controller('/api/v1/auth')
export class StartMapsAuthorizationAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Sign me in to MyPreflight Maps',
    description:
      'MyPreflight Maps sends the browser to the app, which calls this for the signed-in user and sends the browser ' +
      'back to `redirectUri` with the code. The code works once, and only with the verifier behind `codeChallenge`.',
  })
  @ApiBearerAuth('jwt')
  @ApiBody({ type: StartMapsAuthorizationRequest })
  @ApiCreatedResponse({ type: MapsAuthorizationStart })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @Post('/maps')
  @HttpCode(HttpStatus.CREATED)
  async run(
    @Body() body: StartMapsAuthorizationRequest,
    @Req() request: AuthorizedRequest,
  ): Promise<MapsAuthorizationStart> {
    const command = new StartMapsAuthorizationCommand(
      request.user.sub,
      body.codeChallenge,
    );

    return this.commandBus.execute(command);
  }
}
