import { Controller, Get, Query } from '@nestjs/common';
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
import { UserRole } from '../../../../../users/model/user-role.model';
import {
  FlightFilterOptions,
  FlightFilterOptionsFilters,
} from '../../request/flight.dto';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { FlightPhase } from '../../../../model/flight.model';
import { GetFlightFilterOptionsQuery } from '../../../../application/query/get-flight-filter-options.query';

@ApiTags('flight')
@Controller('api/v1/flight/filter-options')
export class GetFlightFilterOptionsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve what the flight list can be filtered by',
    description:
      'The airports and captains found among the flights of a phase, or among all flights, to offer as filters of the flight list. ' +
      '**NOTE:** This endpoint is only available for users with `operations` or `admin` role.',
  })
  @ApiQuery({
    name: 'phase',
    description: 'Only the flights the list answers for this phase',
    enum: FlightPhase,
    required: false,
  })
  @ApiBearerAuth('jwt')
  @ApiOkResponse({ type: FlightFilterOptions })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @Get()
  @Role(UserRole.Operations, UserRole.Admin)
  async run(
    @Query() filters: FlightFilterOptionsFilters,
  ): Promise<FlightFilterOptions> {
    return this.queryBus.execute(
      new GetFlightFilterOptionsQuery(filters.phase),
    );
  }
}
