import { Controller, Get, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { MyAircraftHistoryEntry } from '../../../model/my-aircraft-history.model';
import { ListMyAircraftHistoryQuery } from '../../../application/query/list-my-aircraft-history.query';
import { UnauthorizedResponse } from '../../../../../core/http/response/unauthorized.response';
import { AuthorizedRequest } from '../../../../../core/http/request/authorized.request';

@ApiTags('user')
@Controller('/api/v1/user')
export class ListMyAircraftHistoryAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary:
      'List every aircraft the current user has flown as captain, once each, with the flights they flew it on, the latest check-in first',
  })
  @ApiBearerAuth('jwt')
  @ApiOkResponse({
    type: MyAircraftHistoryEntry,
    isArray: true,
  })
  @ApiUnauthorizedResponse({
    description: 'User is not authorized (token is missing)',
    type: UnauthorizedResponse,
  })
  @Get('/me/aircraft-history')
  run(@Req() request: AuthorizedRequest): Promise<MyAircraftHistoryEntry[]> {
    return this.queryBus.execute(
      new ListMyAircraftHistoryQuery(request.user.sub),
    );
  }
}
