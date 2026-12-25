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
import { AirportType } from '../../../../../airports/model/airport.model';
import {
  FlightAirport,
  FlightAirportListFilters,
} from '../../request/flight-list-v2.dto';
import { ListFlightAirportsQuery } from '../../../../application/query/list-flight-airports.query';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { FlightPhase } from '../../../../model/flight.model';

@ApiTags('flight')
@Controller('api/v2/flight/airport')
export class ListFlightAirportsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'List the airports flights use',
    description:
      'Each airport once, by IATA code. **NOTE:** This endpoint is only available for users with `operations` or `admin` role.',
  })
  @ApiQuery({
    name: 'phase',
    description: 'Only the flights the flight list answers for this phase',
    enum: FlightPhase,
    required: false,
  })
  @ApiQuery({
    name: 'type',
    description: 'Only airports the flights use in this role',
    enum: AirportType,
    required: false,
  })
  @ApiBearerAuth('jwt')
  @ApiOkResponse({ type: FlightAirport, isArray: true })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @Get()
  @Role(UserRole.Operations, UserRole.Admin)
  async run(
    @Query() filters: FlightAirportListFilters,
  ): Promise<FlightAirport[]> {
    return this.queryBus.execute(
      new ListFlightAirportsQuery(filters.phase, filters.type),
    );
  }
}
