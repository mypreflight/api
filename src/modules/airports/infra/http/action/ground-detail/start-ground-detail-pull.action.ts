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
import { GetGroundDetailPullQuery } from '../../../../application/query/osm/get-ground-detail-pull.query';
import { OsmPullKind } from '../../../../model/osm-pull.model';
import { GetGroundDetailPullResponse } from '../../request/ground-detail.dto';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';

@ApiTags('airport ground detail')
@Controller('api/v1/airport/:airportId/ground-detail/pull')
export class StartGroundDetailPullAction {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @ApiOperation({
    summary: 'Import the airport ground detail from OpenStreetMap',
    deprecated: true,
    description:
      'Reads the taxiways, holding points, stand lines, aprons, buildings, jet bridges, control towers, approach ' +
      'lights, PAPIs, windsocks, stopways, navaids and construction sites OpenStreetMap holds for this airport in ' +
      'the background, and answers at once with the state of the read. Follow it with `GET` on this path.\n\n' +
      '**Deprecated**: `POST` on `enrich/pull` reads the ground detail with the rest of the airport, for one ' +
      'review.\n\n' +
      '**Nothing is reviewed**: a read that succeeds replaces the whole detail stored for the airport, and one ' +
      'that fails leaves it. Runways, terminals, parking positions and gates are not touched; `enrich` proposes ' +
      'those. An airport imported from OpenStreetMap gets its ground detail without this.\n\n' +
      'A start while a read is already running joins it rather than reading twice. When OpenStreetMap cannot be ' +
      'reached, the read is tried again after a minute and after two more, three reads in all.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiAcceptedResponse({ type: GetGroundDetailPullResponse })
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
  ): Promise<GetGroundDetailPullResponse> {
    const command = new StartAirportOsmPullCommand(
      airportId,
      OsmPullKind.GroundDetail,
      request.user.sub,
    );
    await this.commandBus.execute(command);

    const query = new GetGroundDetailPullQuery(airportId);
    return this.queryBus.execute(query);
  }
}
