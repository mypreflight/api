import { Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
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
import { FlightPlanCheckResponse } from '../../../../model/flight-plan-revision.model';
import { CheckFlightPlanRevisionCommand } from '../../../../application/command/check-flight-plan-revision.command';

@ApiTags('flight plan')
@Controller('api/v1/flight')
export class CheckFlightPlanRevisionAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Check SimBrief for a newer plan of a flight',
    description:
      'Fetches the latest plan from the SimBrief account the flight was imported with, the same way the system does every two minutes from check-in until boarding finishes. ' +
      'A plan with another departure, destination, aircraft type, registration or airline, or an off-block more than six hours from the schedule, is another flight: the outcome is `mismatch` and nothing is recorded. ' +
      'A plan that changes nothing the flight uses is `up_to_date`. A newer plan that changes something is offered as `new_revision`, and replaces any plan offered before it. <br />' +
      '**NOTE:** This action is only allowed until off-block, for a flight imported from SimBrief. <br />' +
      "**NOTE:** This endpoint is only available for the flight's captain and users with `operations` role.",
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiOkResponse({ type: FlightPlanCheckResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiUnprocessableEntityResponse({
    description:
      'The flight has left its stand, was not imported from SimBrief, or the account it was imported with is no longer connected to SimBrief.',
  })
  @Post('/:id/flight-plan/revisions/check')
  @HttpCode(HttpStatus.OK)
  @Role(UserRole.CabinCrew, UserRole.Operations)
  async run(
    @UuidParam('id') id: string,
    @Req() request: AuthorizedRequest,
  ): Promise<FlightPlanCheckResponse> {
    return this.commandBus.execute(
      new CheckFlightPlanRevisionCommand(id, request.user),
    );
  }
}
