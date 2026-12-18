import { Controller, Get } from '@nestjs/common';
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
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { UserRole } from '../../../../../users/model/user-role.model';
import { GetAirportOsmPullQuery } from '../../../../application/query/osm/get-airport-osm-pull.query';
import { GetAirportOsmPullResponse } from '../../request/osm-pull.dto';

@ApiTags('airport data enrichment')
@Controller('api/v1/airport/:airportId/enrich/pull')
export class GetOsmPullAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Follow the background read of OpenStreetMap',
    description:
      'Answers whether a read started with `POST` on this path is running, has failed and why, and whether a ' +
      'pull is held for the airport to review through `GET` on `enrich`. Reads nothing from OpenStreetMap.\n\n' +
      'The state lives in memory beside the held pull: a read still running when the API restarts is lost, ' +
      'and this answers idle with no pull held, so start it again.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiOkResponse({ type: GetAirportOsmPullResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({
    type: GenericNotFoundResponse,
    description: 'The airport does not exist',
  })
  @Get()
  @Role(UserRole.Operations)
  async run(
    @UuidParam('airportId') airportId: string,
  ): Promise<GetAirportOsmPullResponse> {
    const query = new GetAirportOsmPullQuery(airportId);
    return this.queryBus.execute(query);
  }
}
