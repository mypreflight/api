import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { SkipAuth } from '../../../../../../core/http/auth/decorator/skip-auth.decorator';
import { RecentFlight } from '../../../../model/live-flight.model';
import { ListRecentFlightsQuery } from '../../../../application/query/live/list-recent-flights.query';

@ApiTags('live map')
@Controller('api/v1/live-flight/recent')
export class ListRecentFlightsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'List the public flights that came on block last',
    description:
      'The 8 public flights flown with the Transponder that came on block last, latest first, which the live map lists while nobody is in the air. The list is held for a minute, so an on-block can take that long to show. A flight whose pilot hides it leaves at once.',
  })
  @ApiOkResponse({ type: RecentFlight, isArray: true })
  @Get()
  @SkipAuth()
  async run(): Promise<RecentFlight[]> {
    return this.queryBus.execute(new ListRecentFlightsQuery());
  }
}
