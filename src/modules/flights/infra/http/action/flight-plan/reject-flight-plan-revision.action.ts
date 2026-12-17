import { Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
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
import { RejectFlightPlanRevisionCommand } from '../../../../application/command/reject-flight-plan-revision.command';

@ApiTags('flight plan')
@Controller('api/v1/flight')
export class RejectFlightPlanRevisionAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Reject the waiting SimBrief plan of a flight',
    description:
      'Rejects the waiting SimBrief plan. The flight keeps the plan it uses now and the same plan is not offered again; a newer one from SimBrief is. <br />' +
      "**NOTE:** This endpoint is only available for the flight's captain and users with `operations` role.",
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiParam({
    name: 'revisionId',
    description: 'Unique identifier of the waiting plan revision',
  })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiConflictResponse({
    description:
      'The revision is no longer waiting: it was already reviewed, a newer plan replaced it, or the flight left its stand.',
  })
  @Post('/:id/flight-plan/revisions/:revisionId/reject')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.CabinCrew, UserRole.Operations)
  async run(
    @UuidParam('id') id: string,
    @UuidParam('revisionId') revisionId: string,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new RejectFlightPlanRevisionCommand(id, revisionId, request.user),
    );
  }
}
