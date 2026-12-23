import { Controller, HttpCode, Post } from '@nestjs/common';
import {
  ApiBadGatewayResponse,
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
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { UserRole } from '../../../../../users/model/user-role.model';
import { LoadAirportNotamsCommand } from '../../../../application/command/notam/load-airport-notams.command';
import { ListAirportNotamsQuery } from '../../../../application/query/notam/list-airport-notams.query';
import { GetAirportNotamResponse } from '../../../../model/airport-notam.model';

@ApiTags('airport notam')
@Controller('api/v1/airport/:airportId/notam/load')
export class LoadNotamsAction {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @ApiOperation({
    summary: 'Load the airport NOTAMs from the FAA now',
    description:
      'Reads every NOTAM the FAA holds for this airport and replaces the ones stored. The feed does this by itself, ' +
      'so it is only for an airport that looks wrong. The FAA allows one read every 3 minutes, shared with the feed ' +
      'and the oceanic tracks.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiOkResponse({ type: GetAirportNotamResponse, isArray: true })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiBadGatewayResponse({ description: 'The FAA could not be read' })
  @Post()
  @HttpCode(200)
  @Role(UserRole.Operations)
  async run(
    @UuidParam('airportId') airportId: string,
  ): Promise<GetAirportNotamResponse[]> {
    const command = new LoadAirportNotamsCommand(airportId);
    await this.commandBus.execute(command);

    const query = new ListAirportNotamsQuery(airportId);
    return this.queryBus.execute(query);
  }
}
