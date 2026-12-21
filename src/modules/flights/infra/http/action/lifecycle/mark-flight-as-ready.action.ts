import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import { UserRole } from '../../../../../users/model/user-role.model';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { MarkAsReadyCommand } from '../../../../application/command/mark-as-ready.command';
import { CaptainAssignmentRequest } from '../../request/flight.dto';

@ApiTags('flight actions')
@Controller('api/v1/flight')
export class MarkFlightAsReadyAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Mark flight as ready',
    description:
      'Releases the flight to its captain, the only pilot who can then check in. <br />' +
      '**NOTE:** This action is only allowed for flights in `created` status. <br />' +
      '**NOTE:** The captain must be a `cabin crew` account. <br />' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({
    name: 'id',
    description: 'Flight unique identifier',
  })
  @ApiBody({ type: CaptainAssignmentRequest })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({
    description: 'The flight or the captain does not exist.',
    type: GenericNotFoundResponse,
  })
  @ApiUnprocessableEntityResponse({
    description:
      'The flight is not in created status, has no preliminary loadsheet, or the captain is not a pilot.',
  })
  @Post('/:id/mark-as-ready')
  @Role(UserRole.Operations)
  @HttpCode(HttpStatus.NO_CONTENT)
  async run(
    @UuidParam('id') id: string,
    @Body() body: CaptainAssignmentRequest,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    const command = new MarkAsReadyCommand(
      id,
      request.user.sub,
      body.captainId,
    );
    await this.commandBus.execute(command);
  }
}
