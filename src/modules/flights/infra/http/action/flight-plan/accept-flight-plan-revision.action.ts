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
import { AcceptFlightPlanRevisionCommand } from '../../../../application/command/accept-flight-plan-revision.command';

@ApiTags('flight plan')
@Controller('api/v1/flight')
export class AcceptFlightPlanRevisionAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Accept the waiting SimBrief plan of a flight',
    description:
      'Applies the waiting SimBrief plan exactly as it was offered. Until boarding finishes that is everything; after it, the plan without the load, until off-block. ' +
      'The route, cruise level, alternates, ETOPS airports, fuel plan, OFP, runway analysis, NOTAMs and estimated times are replaced; the scheduled times and the crew are kept. Runways and the ATC callsign change only where SimBrief changed them between the two plans. ' +
      'Weather is monitored at the alternates the plan adds and no longer at those it removes. A new preliminary loadsheet revision is issued, by the user who accepts, only when a figure changes; the passenger list is drawn again only when the passengers change, and the cargo manifest and NOTOC only when the load does. ' +
      'Changes are recorded as made by SimBrief, with the release. <br />' +
      '**NOTE:** This action is only allowed until off-block, for the plan waiting to be reviewed. <br />' +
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
  @ApiUnprocessableEntityResponse({
    description:
      'The flight has left its stand, or the captain refuses SimBrief plans with more passengers than seats and this one has more.',
  })
  @Post('/:id/flight-plan/revisions/:revisionId/accept')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.CabinCrew, UserRole.Operations)
  async run(
    @UuidParam('id') id: string,
    @UuidParam('revisionId') revisionId: string,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new AcceptFlightPlanRevisionCommand(id, revisionId, request.user),
    );
  }
}
