import { Body, Controller, Put, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { UserRole } from '../../../../../users/model/user-role.model';
import {
  CaptainAssignmentRequest,
  GetFlightResponse,
} from '../../request/flight.dto';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { GetFlightQuery } from '../../../../application/query/get-flight.query';
import { AssignCaptainCommand } from '../../../../application/command/assign-captain.command';

@ApiTags('flight actions')
@Controller('api/v1/flight')
export class AssignCaptainAction {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @ApiOperation({
    summary: 'Assign the captain of a ready flight',
    description:
      'Gives a released flight to another pilot, or a captain to a flight released before captains were assigned. Only the captain can check in. <br />' +
      '**NOTE:** This action is only allowed for flights in `ready` status. <br />' +
      '**NOTE:** The captain must be a `cabin crew` account. <br />' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiBody({ type: CaptainAssignmentRequest })
  @ApiOkResponse({ type: GetFlightResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({
    description: 'The flight or the captain does not exist.',
    type: GenericNotFoundResponse,
  })
  @ApiUnprocessableEntityResponse({
    description: 'The flight is not ready, or the captain is not a pilot.',
  })
  @Put('/:id/captain')
  @Role(UserRole.Operations)
  async run(
    @UuidParam('id') id: string,
    @Req() request: AuthorizedRequest,
    @Body() body: CaptainAssignmentRequest,
  ): Promise<GetFlightResponse> {
    const assignCommand = new AssignCaptainCommand(
      id,
      request.user,
      body.captainId,
    );
    await this.commandBus.execute(assignCommand);

    const reloadQuery = new GetFlightQuery(id);
    return this.queryBus.execute(reloadQuery);
  }
}
