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
import { PilotDto } from '../../../../../users/infra/http/request/get-user.dto';
import { FlightCaptainListFilters } from '../../request/flight-list-v2.dto';
import { ListFlightCaptainsQuery } from '../../../../application/query/list-flight-captains.query';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { FlightPhase } from '../../../../model/flight.model';

@ApiTags('flight')
@Controller('api/v2/flight/captain')
export class ListFlightCaptainsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'List the captains of flights',
    description:
      'Each pilot once, by name. **NOTE:** This endpoint is only available for users with `operations` or `admin` role.',
  })
  @ApiQuery({
    name: 'phase',
    description: 'Only the flights the flight list answers for this phase',
    enum: FlightPhase,
    required: false,
  })
  @ApiBearerAuth('jwt')
  @ApiOkResponse({ type: PilotDto, isArray: true })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @Get()
  @Role(UserRole.Operations, UserRole.Admin)
  async run(@Query() filters: FlightCaptainListFilters): Promise<PilotDto[]> {
    return this.queryBus.execute(new ListFlightCaptainsQuery(filters.phase));
  }
}
