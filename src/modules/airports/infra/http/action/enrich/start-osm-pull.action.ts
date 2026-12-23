import { Controller, HttpCode, Post, Req } from '@nestjs/common';
import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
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
import { StartAirportOsmPullCommand } from '../../../../application/command/osm/start-airport-osm-pull.command';
import { GetAirportOsmPullQuery } from '../../../../application/query/osm/get-airport-osm-pull.query';
import { OsmPullKind } from '../../../../model/osm-pull.model';
import { GetAirportOsmPullResponse } from '../../request/osm-pull.dto';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';

@ApiTags('airport data enrichment')
@Controller('api/v1/airport/:airportId/enrich/pull')
export class StartOsmPullAction {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @ApiOperation({
    summary: 'Start reading an airport from OpenStreetMap',
    description:
      'Reads the boundary, runways, terminals, parking positions and gates OpenStreetMap holds for this airport, ' +
      'then its ground detail (taxiways, holding points, aprons and the rest), ' +
      'in the background and answers at once with the state of the read. Follow it with `GET` on this path; once ' +
      'it is idle with a pull held, `GET` on `enrich` answers the proposal from that pull. **Nothing is written ' +
      'to the airport.**\n\n' +
      'Every start reads OpenStreetMap afresh, replacing the pull held for this airport once the read succeeds. ' +
      'A start while a read is already running joins it rather than reading twice. When OpenStreetMap cannot be ' +
      'reached, the read is tried again after a minute and after two more, three reads in all. The ground detail ' +
      'has three reads of its own; when they all fail, the rest is held without it and the proposal says why.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiAcceptedResponse({ type: GetAirportOsmPullResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({
    type: GenericNotFoundResponse,
    description: 'The airport does not exist',
  })
  @Post()
  @HttpCode(202)
  @Role(UserRole.Operations)
  async run(
    @Req() request: AuthorizedRequest,
    @UuidParam('airportId') airportId: string,
  ): Promise<GetAirportOsmPullResponse> {
    const command = new StartAirportOsmPullCommand(
      airportId,
      OsmPullKind.Infrastructure,
      request.user.sub,
    );
    await this.commandBus.execute(command);

    const query = new GetAirportOsmPullQuery(airportId);
    return this.queryBus.execute(query);
  }
}
