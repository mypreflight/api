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
import { ReportParkedStandCommand } from '../../../../application/command/report-parked-stand.command';
import {
  ReportParkedStandDto,
  toParkedStandReport,
} from '../../request/parked-stand.dto';

@ApiTags('flight actions')
@Controller('api/v1/flight')
export class ReportParkedStandAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Report the stand GSX has the aircraft parked at',
    description:
      "Sent by the Transponder when GSX names the airport and stand the aircraft is at. When the flight's departure stand is still empty before boarding starts, or its arrival stand is empty from on-block until the flight is closed, and the stand GSX names matches exactly one stand at that airport, that stand is filled in and the change is recorded with `gsx` as its source. Otherwise nothing changes: a stand already set is never replaced, and a diverted flight's arrival stand is never filled. <br />" +
      'While the aircraft is parked (from check-in until off-block at the departure airport, from on-block until closing at the destination), what GSX says about the matched stand is proposed to Operations as a change request with `gsx` as its source and no requester: its largest wingspan, a jet bridge, hydrant fuelling, and the aircraft position when the stand has no coordinates or they are more than 100 m from it. GSX proposes each field of a stand only once. <br />' +
      '**NOTE:** Only the Transponder may send it (`403` otherwise), only for a flight whose captain is the signed-in user (`403`), and only while their GSX integration is on (`422`). <br />' +
      '**NOTE:** Reports are taken from check-in until the flight is closed (`422` otherwise).',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiBody({ type: ReportParkedStandDto })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiUnprocessableEntityResponse({
    description:
      'The GSX integration is off, or the flight is outside the window for stand reports',
  })
  @AllowClient(SessionClient.Transponder)
  @Put('/:id/parked-stand')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.CabinCrew)
  async run(
    @UuidParam('id') id: string,
    @Body() body: ReportParkedStandDto,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    const command = new ReportParkedStandCommand(
      id,
      request.user.sub,
      toParkedStandReport(body),
    );

    await this.commandBus.execute(command);
  }
}
