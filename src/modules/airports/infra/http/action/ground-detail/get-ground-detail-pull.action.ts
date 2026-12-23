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
import { GetGroundDetailPullQuery } from '../../../../application/query/osm/get-ground-detail-pull.query';
import { GetGroundDetailPullResponse } from '../../request/ground-detail.dto';

@ApiTags('airport ground detail')
@Controller('api/v1/airport/:airportId/ground-detail/pull')
export class GetGroundDetailPullAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Follow the import of the airport ground detail',
    description:
      'Answers whether a read started with `POST` on this path is running or has failed and why, and what is ' +
      'stored for the airport: when it was read and how many elements of each kind it holds. Reads nothing from ' +
      'OpenStreetMap.\n\n' +
      'The state of a read lives in memory, so one still running when the API restarts is lost and this answers ' +
      'idle; the stored detail stays.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiOkResponse({ type: GetGroundDetailPullResponse })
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
  ): Promise<GetGroundDetailPullResponse> {
    const query = new GetGroundDetailPullQuery(airportId);
    return this.queryBus.execute(query);
  }
}
