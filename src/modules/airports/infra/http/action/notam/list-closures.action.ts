import { Controller, Get, Query } from '@nestjs/common';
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
import { AllowClient } from '../../../../../../core/http/auth/decorator/allow-client.decorator';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { SessionClient } from '../../../../../auth/model/session-client.model';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { ListAirportClosuresQuery } from '../../../../application/query/notam/list-airport-closures.query';
import { GetAirportClosuresResponse } from '../../../../model/airport-notam.model';
import { ListClosuresFilters } from '../../request/notam.dto';

@ApiTags('airport notam')
@Controller('api/v1/airport/:airportId/closure')
export class ListClosuresAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve what NOTAMs close at an airport',
    description:
      'Returns the runways, taxiways, stands, aprons and the airport itself that NOTAMs close now or later, read ' +
      'from their text by rules, each with whether it is closed at the time asked about. What the rules cannot read ' +
      'is never guessed: a closure with hours in an unknown form answers `isClosed: null`, and NOTAMs that close ' +
      'something else in an unknown form are listed in `unreadNotamIds`.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiOkResponse({ type: GetAirportClosuresResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @AllowClient(SessionClient.Web, SessionClient.Maps)
  @Get()
  async run(
    @UuidParam('airportId') airportId: string,
    @Query() { at }: ListClosuresFilters,
  ): Promise<GetAirportClosuresResponse> {
    const query = new ListAirportClosuresQuery(
      airportId,
      at === undefined ? new Date() : new Date(at),
    );
    return this.queryBus.execute(query);
  }
}
