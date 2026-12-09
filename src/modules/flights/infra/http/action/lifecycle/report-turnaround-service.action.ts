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
import { UserRole } from '../../../../../users/model/user-role.model';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { AllowClient } from '../../../../../../core/http/auth/decorator/allow-client.decorator';
import { SessionClient } from '../../../../../auth/model/session-client.model';
import { ReportTurnaroundServiceCommand } from '../../../../application/command/report-turnaround-service.command';
import {
  ReportTurnaroundServiceDto,
  toTurnaroundServiceReport,
} from '../../request/turnaround-service.dto';

@ApiTags('flight actions')
@Controller('api/v1/flight')
export class ReportTurnaroundServiceAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Report a GSX turnaround service changing state',
    description:
      'Sent by the Transponder when a GSX service other than boarding and deboarding changes state, such as refuelling starting or the pushback completing. Each change is stored as a `flight.turnaround-service-changed` event in the flight history and sent to the flight-events socket. A report of the state already recorded for that service records nothing. <br />' +
      '**NOTE:** Only the Transponder may send it (`403` otherwise), only for a flight whose captain is the signed-in user (`403`), and only while their GSX integration is on (`422`). <br />' +
      '**NOTE:** Turnaround services are taken from check-in until the flight is closed (`422` otherwise).',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiBody({ type: ReportTurnaroundServiceDto })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiUnprocessableEntityResponse({
    description:
      'The GSX integration is off, or the flight is outside the window for turnaround services',
  })
  @AllowClient(SessionClient.Transponder)
  @Put('/:id/turnaround-service')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.CabinCrew)
  async run(
    @UuidParam('id') id: string,
    @Body() body: ReportTurnaroundServiceDto,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    const command = new ReportTurnaroundServiceCommand(
      id,
      request.user.sub,
      toTurnaroundServiceReport(body),
    );

    await this.commandBus.execute(command);
  }
}
