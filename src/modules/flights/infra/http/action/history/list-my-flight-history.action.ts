import { Controller, Get, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { MyFlightHistoryEntry } from '../../../../model/my-flight-history.model';
import { OutlineClosedFlightPathsCommand } from '../../../../application/command/path/outline-closed-flight-paths.command';
import { ListMyFlightHistoryQuery } from '../../../../application/query/history/list-my-flight-history.query';

@ApiTags('flight')
@Controller('/api/v1/user')
export class ListMyFlightHistoryAction {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @ApiOperation({
    summary: 'List every flight you captained and closed, for your history',
    description:
      "One entry per closed flight the signed-in user captained, the flights `GET flight?captain=me&phase=closed` lists, latest off-block first and all at once, so a client can search, filter and total a whole history and draw it on one map: the flight number, the operator, both airports with their city and position, the actual block times and the path flown, simplified to a few dozen points. Cancelled flights are left out, and `path` is null for a flight with no recorded path. A path is outlined as it is recorded; the first request also outlines the user's flights closed before outlines were kept, so it takes longer once. The flight itself is at `GET flight/:id`, its full path at `GET flight/:id/path`.",
  })
  @ApiBearerAuth('jwt')
  @ApiOkResponse({ type: MyFlightHistoryEntry, isArray: true })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @Get('/me/flight-history')
  async run(
    @Req() request: AuthorizedRequest,
  ): Promise<MyFlightHistoryEntry[]> {
    const captainId = request.user.sub;

    await this.commandBus.execute(
      new OutlineClosedFlightPathsCommand(captainId),
    );

    return this.queryBus.execute(new ListMyFlightHistoryQuery(captainId));
  }
}
