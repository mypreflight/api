import { Controller, Get } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { UserRole } from '../../../../../users/model/user-role.model';
import { GetGroundDetailQuery } from '../../../../application/query/ground-detail/get-ground-detail.query';
import { GetGroundDetailResponse } from '../../request/ground-detail.dto';

@ApiTags('airport ground detail')
@Controller('api/v1/airport/:airportId/ground-detail')
export class GetGroundDetailAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve the airport ground detail and its corrections',
    description:
      'Returns the taxiways, holding points, stand lines, aprons and the rest as OpenStreetMap holds them, and ' +
      'beside them what Operations corrected by hand, which is not applied to them.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiOkResponse({ type: GetGroundDetailResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({
    type: GenericNotFoundResponse,
    description: 'The airport does not exist, or nothing was imported for it',
  })
  @Get()
  @Role(UserRole.Operations)
  async run(
    @UuidParam('airportId') airportId: string,
  ): Promise<GetGroundDetailResponse> {
    const query = new GetGroundDetailQuery(airportId);
    return this.queryBus.execute(query);
  }
}
