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
import { ReportTransponderStatusCommand } from '../../../../application/command/report-transponder-status.command';
import {
  ReportTransponderStatusDto,
  TransponderStatusResponse,
} from '../../request/transponder-status.dto';

@ApiTags('flight')
@ApiExtraModels(TransponderStatusResponse)
@Controller('api/v1/flight')
export class ReportTransponderStatusAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Report the Transponder and what it is connected to',
    description:
      'Sent by the Transponder every few seconds while the flight is its current flight, and straight away when the simulator or GSX connects or drops. The API keeps the latest status for 45 seconds, sends it to the flight-events socket as `flight.transponder-status`, shaped as `TransponderStatusResponse`, and sends it again to each new subscriber while it is kept. <br />' +
      '**NOTE:** Only the Transponder may send it (`403` otherwise), and only for a flight whose captain is the signed-in user (`403`). <br />' +
      '**NOTE:** Nothing is stored in the database. A Transponder that stops reporting is gone once the status is 45 seconds old.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiBody({ type: ReportTransponderStatusDto })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @AllowClient(SessionClient.Transponder)
  @Put('/:id/transponder-status')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.CabinCrew)
  async run(
    @UuidParam('id') id: string,
    @Body() body: ReportTransponderStatusDto,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new ReportTransponderStatusCommand(
        id,
        request.user.sub,
        body.simulator,
        body.gsx,
        body.localFeedPort ?? null,
      ),
    );
  }
}
