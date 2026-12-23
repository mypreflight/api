import { Body, Controller, Post, Req } from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { v4 } from 'uuid';
import { UserRole } from '../../../../../users/model/user-role.model';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericConflictResponse } from '../../../../../../core/http/response/conflict.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import {
  GetAirportResponse,
  ImportAirportRequest,
} from '../../request/airport.dto';
import { CreateAirportFromIataCommand } from '../../../../application/command/create-airport-from-iata.command';
import { GetAirportByIdQuery } from '../../../../application/query/get-airport-by-id.query';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';

@ApiTags('airport')
@Controller('api/v1/airport')
export class ImportAirportAction {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @ApiOperation({
    summary: 'Create an airport from its IATA code',
    description:
      "Creates the airport from SkyLink's record under the IATA code, at the `low` grade, and answers at once with `awaitsOsmUpdate: true`. OpenStreetMap's boundary, runways, terminals, stands and gates are then imported in the background, unreviewed, as they would be for an airport a SimBrief plan names; follow `awaitsOsmUpdate` and `osmUpdateFailure` on the airport.\n\n**NOTE:** This endpoint is only available for users with `operations` role.",
  })
  @ApiBearerAuth('jwt')
  @ApiBody({ type: ImportAirportRequest })
  @ApiCreatedResponse({ type: GetAirportResponse })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({
    type: GenericNotFoundResponse,
    description: 'SkyLink holds no airport under the IATA code',
  })
  @ApiConflictResponse({
    type: GenericConflictResponse,
    description:
      'An airport with the IATA code, or the ICAO code SkyLink gives for it, already exists, or SkyLink holds more than one airport under the code',
  })
  @ApiBadGatewayResponse({
    description:
      'SkyLink is unavailable, or reported the airport in a country we do not know',
  })
  @Post('import')
  @Role(UserRole.Operations)
  async run(
    @Req() request: AuthorizedRequest,
    @Body() body: ImportAirportRequest,
  ): Promise<GetAirportResponse> {
    const airportId = v4();

    const command = new CreateAirportFromIataCommand(
      airportId,
      body.iataCode,
      request.user.sub,
    );
    await this.commandBus.execute(command);

    const query = new GetAirportByIdQuery(airportId);
    return this.queryBus.execute(query);
  }
}
