import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Put,
  Req,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import { UserRole } from '../../../../../users/model/user-role';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { AllowClient } from '../../../../../../core/http/auth/decorator/allow-client.decorator';
import { SessionClient } from '../../../../../auth/model/session-client';
import { ReportGroundHandlingCommand } from '../../../../application/command/report-ground-handling.command';
import {
  GroundHandlingResponse,
  ReportGroundHandlingDto,
  toGroundHandlingReport,
} from '../../request/ground-handling.dto';
import { GroundHandlingRequiresTransponderError } from '../../../../model/error/flight.error';

@ApiTags('flight actions')
@ApiExtraModels(GroundHandlingResponse)
@Controller('api/v1/flight')
export class ReportGroundHandlingAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Report boarding or deboarding progress from GSX',
    description:
      'Sent by the Transponder while GSX runs boarding or deboarding, with the counts as GSX publishes them. The API keeps the latest report per service, works out when it should finish, and sends it to the flight-events socket as `flight.ground-handling`, shaped as `GroundHandlingResponse`. <br />' +
      '**NOTE:** Only the Transponder may send it (`403` otherwise), only for a flight whose captain is the signed-in user (`403`), and only while their GSX integration is on (`422`). <br />' +
      '**NOTE:** Boarding progress is taken from check-in until off-block, deboarding progress from on-block until the flight is closed (`422` otherwise). <br />' +
      '**NOTE:** The time of each report is when the API receives it.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiBody({ type: ReportGroundHandlingDto })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiUnprocessableEntityResponse({
    description:
      'The GSX integration is off, or the flight is outside the window for this service',
  })
  @AllowClient(SessionClient.Transponder)
  @Put('/:id/ground-handling')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.CabinCrew)
  async run(
    @UuidParam('id') id: string,
    @Body() body: ReportGroundHandlingDto,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    if (
      (request.user.client ?? SessionClient.Web) !== SessionClient.Transponder
    ) {
      throw new GroundHandlingRequiresTransponderError();
    }

    await this.commandBus.execute(
      new ReportGroundHandlingCommand(
        id,
        request.user.sub,
        body.service,
        toGroundHandlingReport(body),
      ),
    );
  }
}
