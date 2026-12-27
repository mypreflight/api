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
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AllowClient } from '../../../../../../core/http/auth/decorator/allow-client.decorator';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { SessionClient } from '../../../../../auth/model/session-client.model';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { GetAirportNotamResponse } from '../../../../model/airport-notam.model';
import { ListAirportNotamsQuery } from '../../../../application/query/notam/list-airport-notams.query';

@ApiTags('airport notam')
@Controller('api/v1/airport/:airportId/notam')
export class ListNotamsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve NOTAMs currently in force at an airport',
    description:
      'Returns the NOTAMs in force at the airport: those with no expiry and those expiring in the future, newest effective first. Expired NOTAMs are omitted.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiOkResponse({ type: GetAirportNotamResponse, isArray: true })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @AllowClient(SessionClient.Web, SessionClient.Maps)
  @Get()
  async run(
    @UuidParam('airportId') airportId: string,
  ): Promise<GetAirportNotamResponse[]> {
    const query = new ListAirportNotamsQuery(airportId);
    return this.queryBus.execute(query);
  }
}
