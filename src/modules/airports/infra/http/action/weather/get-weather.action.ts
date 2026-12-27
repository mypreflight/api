import { Controller, Get, Query, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AllowClient } from '../../../../../../core/http/auth/decorator/allow-client.decorator';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { SessionClient } from '../../../../../auth/model/session-client.model';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { GetAirportWeatherResponse } from '../../../../model/airport-weather.model';
import {
  GetWeatherFilters,
  WeatherSourceFilter,
} from '../../request/weather.dto';
import { GetAirportWeatherQuery } from '../../../../application/query/weather/get-airport-weather.query';

@ApiTags('airport weather')
@Controller('api/v1/airport/:airportId/weather')
export class GetWeatherAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve stored weather reports for an airport',
    description:
      "Returns the airport's reports, ordered by source and then information type. " +
      "Without a `source` filter the caller's own default weather source is used. " +
      'An airport with no matching report returns an empty collection.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiQuery({
    name: 'source',
    description: 'Filter reports by the provider that published them',
    type: 'string',
    enum: WeatherSourceFilter,
    default: WeatherSourceFilter.UserDefault,
    required: false,
  })
  @ApiOkResponse({ type: GetAirportWeatherResponse, isArray: true })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @AllowClient(SessionClient.Web, SessionClient.Maps)
  @Get()
  async run(
    @Req() request: AuthorizedRequest,
    @UuidParam('airportId') airportId: string,
    @Query() filters: GetWeatherFilters,
  ): Promise<GetAirportWeatherResponse[]> {
    const query = new GetAirportWeatherQuery(
      airportId,
      filters.source,
      request.user.sub,
    );

    return this.queryBus.execute(query);
  }
}
