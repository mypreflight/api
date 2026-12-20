import { Controller, Get } from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { SkipAuth } from '../../../../../../core/http/auth/decorator/skip-auth.decorator';
import { LiveFlight } from '../../../../model/live-flight.model';
import { ListLiveFlightsQuery } from '../../../../application/query/live/list-live-flights.query';

@ApiTags('live map')
@Controller('api/v1/live-flight')
export class ListLiveFlightsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'List every public flight the receiver hears now',
    description:
      'Each public flight from check-in to on-block whose Transponder has reported in the last 10 minutes, at its latest position. The receiver is asked at most once every 10 seconds and the flights are read at most once every 5, so a check-in or an on-block can take that long to show; `ageSeconds` already counts the time a position was held. A flight whose pilot hides it leaves at once.',
  })
  @ApiOkResponse({ type: LiveFlight, isArray: true })
  @ApiBadGatewayResponse({ description: 'The ADS-B receiver did not answer' })
  @Get()
  @SkipAuth()
  async run(): Promise<LiveFlight[]> {
    return this.queryBus.execute(new ListLiveFlightsQuery());
  }
}
