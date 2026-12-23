import { Controller, Get } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { UserRole } from '../../../../../users/model/user-role.model';
import { ListDataChangesQuery } from '../../../../application/query/data-change/list-data-changes.query';
import { AirportDataChange } from '../../../../model/airport-data-change.model';

@ApiTags('airport')
@Controller('api/v1/airport/:airportId/data-change')
export class ListDataChangesAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: "Retrieve the history of the airport's data",
    description:
      'Returns the latest 100 changes to the airport, its runways, terminals, parking positions, gates and ground ' +
      'detail, latest first: what Operations created, edited or removed, the proposals they accepted, and every ' +
      'OpenStreetMap import with the version of the importer that read it, failed ones included. Weather and NOTAMs ' +
      'are not airport data here. Changes made before the history was kept are not in it.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiOkResponse({ type: AirportDataChange, isArray: true })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @Get()
  @Role(UserRole.Operations)
  async run(
    @UuidParam('airportId') airportId: string,
  ): Promise<AirportDataChange[]> {
    const query = new ListDataChangesQuery(airportId);
    return this.queryBus.execute(query);
  }
}
