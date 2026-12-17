import { Controller, Get, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { UserRole } from '../../../../../users/model/user-role.model';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { FlightPlanRevisionsResponse } from '../../../../model/flight-plan-revision.model';
import { GetFlightPlanRevisionsQuery } from '../../../../application/query/get-flight-plan-revisions.query';

@ApiTags('flight plan')
@Controller('api/v1/flight')
export class GetFlightPlanRevisionsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'List the SimBrief plan revisions of a flight',
    description:
      'Lists every SimBrief plan the flight was imported from or offered, and describes the one waiting to be accepted or rejected: what it changes against the plan the flight uses now, and what accepting it applies. ' +
      'The loadsheet part names the revision accepting would issue, the seat cap it is held to, and whether the passenger list and the cargo manifest are drawn again. ' +
      '`acceptRefusal` says why the signed-in captain cannot accept the plan, when their SimBrief settings refuse plans with more passengers than seats. <br />' +
      '**NOTE:** This endpoint is only available for users with `cabin crew` or `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiOkResponse({ type: FlightPlanRevisionsResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @Get('/:id/flight-plan/revisions')
  @Role(UserRole.CabinCrew, UserRole.Operations)
  async run(
    @UuidParam('id') id: string,
    @Req() request: AuthorizedRequest,
  ): Promise<FlightPlanRevisionsResponse> {
    return this.queryBus.execute(
      new GetFlightPlanRevisionsQuery(id, request.user),
    );
  }
}
