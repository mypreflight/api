import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { SkipAuth } from '../../../../../../core/http/auth/decorator/skip-auth.decorator';
import { AirportMarker } from '../../../../model/airport-marker.model';
import { ListAirportMarkersQuery } from '../../../../application/query/list-airport-markers.query';

@ApiTags('airport')
@Controller('api/v1/airport')
export class ListAirportMarkersAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'List every airport as a point on a map',
    description:
      "Each airport's codes, name, city, country, time zone and location, and whether its ground was imported, by ICAO code, without its outline: `GET api/v1/airport` carries each airport's shape, about 97% of its size. An airport whose location holds no coordinates is left out.",
  })
  @ApiOkResponse({ type: AirportMarker, isArray: true })
  @Get('marker')
  @SkipAuth()
  async run(): Promise<AirportMarker[]> {
    return this.queryBus.execute(new ListAirportMarkersQuery());
  }
}
