import { Controller, Get, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import {
  GetNearestAirportResponse,
  NearestAirportsFilters,
} from '../../request/airport.dto';
import { ListNearestAirportsQuery } from '../../../../application/query/list-nearest-airports.query';

@ApiTags('airport')
@Controller('api/v1/airport')
export class ListNearestAirportsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve the airports nearest to a point, nearest first',
  })
  @ApiBearerAuth('jwt')
  @ApiOkResponse({ type: GetNearestAirportResponse, isArray: true })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @Get('nearest')
  async run(
    @Query() filters: NearestAirportsFilters,
  ): Promise<GetNearestAirportResponse[]> {
    const { latitude, longitude, limit } = filters;
    const query = new ListNearestAirportsQuery({ latitude, longitude }, limit);

    return this.queryBus.execute(query);
  }
}
