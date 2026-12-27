import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import { Response } from 'express';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { GetFlightResponse } from '../../request/flight.dto';
import { FlightListV2Filters } from '../../request/flight-list-v2.dto';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { SkipAuth } from '../../../../../../core/http/auth/decorator/skip-auth.decorator';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import {
  FlightFlag,
  FlightListCaptain,
  FlightListOrder,
  FlightListSort,
  FlightPhase,
  FlightStatus,
} from '../../../../model/flight.model';
import { ListAllFlightsQuery } from '../../../../application/query/list-all-flights.query';
import { assertMayListByCaptain } from '../../../../model/policy/flight-list.policy';
import { OwnFlightsRequireSignInError } from '../../../../model/error/flight.error';

@ApiTags('flight')
@Controller('api/v2/flight')
export class ListFlightsV2Action {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve all flights',
    description:
      'Every filter narrows the list further. A filter that takes several values is repeated (`status=ready&status=created`), 50 times at most, and matches flights with any of them.',
  })
  @ApiQuery({
    name: 'phase',
    description:
      'Filter by flight phase. `finished` lists closed and cancelled flights; `closed` only the closed ones.',
    type: 'string',
    enum: FlightPhase,
    required: false,
  })
  @ApiQuery({
    name: 'page',
    description: 'Page number',
    type: 'number',
    minimum: 1,
    default: 1,
    required: false,
  })
  @ApiQuery({
    name: 'limit',
    description: 'Maximum number of items to return',
    type: 'number',
    minimum: 1,
    maximum: 100,
    default: 10,
    required: false,
  })
  @ApiQuery({
    name: 'sort',
    description:
      'Field the list is ordered by: when the flight was created, its scheduled off-block time or its actual on-block time. Flights without the chosen time come last.',
    type: 'string',
    enum: FlightListSort,
    default: FlightListSort.ScheduledOffBlockTime,
    required: false,
  })
  @ApiQuery({
    name: 'captain',
    description:
      'Only flights with these captains, by user ID. `me` stands for the signed-in user and `none` for flights without a captain. Anything but `me` is only for `operations` and `admin`.',
    type: 'string',
    isArray: true,
    required: false,
  })
  @ApiQuery({
    name: 'aircraft',
    description: 'Only flights flown by these aircraft, by aircraft ID',
    type: 'string',
    isArray: true,
    required: false,
  })
  @ApiQuery({
    name: 'departure',
    description: 'Only flights departing from these airports, by airport ID',
    type: 'string',
    isArray: true,
    required: false,
  })
  @ApiQuery({
    name: 'arrival',
    description:
      'Only flights planned to these airports, by airport ID. An alternate or a diversion airport does not count.',
    type: 'string',
    isArray: true,
    required: false,
  })
  @ApiQuery({
    name: 'status',
    description:
      'Only flights in these statuses, or with these flags: `emergency` (declared and not resolved), `diverted`, `delayed`.',
    enum: [...Object.values(FlightStatus), ...Object.values(FlightFlag)],
    isArray: true,
    required: false,
  })
  @ApiQuery({
    name: 'scheduledFrom',
    description: 'Only flights scheduled off-block on this UTC day or later',
    type: 'string',
    example: '2026-01-01',
    required: false,
  })
  @ApiQuery({
    name: 'scheduledTo',
    description: 'Only flights scheduled off-block on this UTC day or earlier',
    type: 'string',
    example: '2026-01-03',
    required: false,
  })
  @ApiQuery({
    name: 'search',
    description:
      'Text to find in the flight number, callsign, airline name, aircraft registration or aircraft type, ignoring case',
    type: 'string',
    maxLength: 50,
    required: false,
  })
  @ApiQuery({
    name: 'order',
    description: 'Direction of the ordering',
    type: 'string',
    enum: FlightListOrder,
    default: FlightListOrder.Descending,
    required: false,
  })
  @ApiBearerAuth('jwt')
  @ApiOkResponse({
    type: GetFlightResponse,
    isArray: true,
    headers: {
      'X-Total-Count': {
        description: 'Total number of flights',
        schema: { type: 'number' },
      },
    },
  })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @Get()
  @SkipAuth()
  async run(
    @Req() request: AuthorizedRequest,
    @Query() filters: FlightListV2Filters,
    @Res() response: Response,
  ): Promise<void> {
    const onlyPublic = !request.user;

    const captains = filters.captain ?? [];

    if (captains.includes(FlightListCaptain.Me) && !request.user) {
      throw new OwnFlightsRequireSignInError();
    }

    if (captains.some((captain) => captain !== FlightListCaptain.Me)) {
      assertMayListByCaptain(request.user?.role ?? null);
    }

    const captainIds = filters.captain?.map((captain) =>
      captain === FlightListCaptain.Me ? request.user.sub : captain,
    );
    const query = new ListAllFlightsQuery(onlyPublic, {
      ...filters,
      captainIds,
    });
    const { flights, totalCount } = await this.queryBus.execute(query);

    response.setHeader('X-Total-Count', totalCount.toString());
    response.json(flights);
  }
}
