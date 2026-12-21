import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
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
import { RecordProfileChunkCommand } from '../../../../application/command/record-profile-chunk.command';
import { ReportProfileChunkDto } from '../../request/profile-recording.dto';
import { toNewProfileChunk } from '../../../../model/mapper/profile-recording.mapper';
import { PROFILE_CHUNK_MAX_SAMPLES } from '../../../../model/profile-recording.model';

@ApiTags('flight path')
@Controller('api/v1/flight')
export class ReportProfileChunkAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Report a chunk of the takeoff and landing profile recording',
    description:
      'Sent by the Transponder while the aircraft is on a runway or flies below 5,000 ft above the ground: the simulator read up to 10 times a second, as columns of equal length, plus its own touchdown values. The API stores the samples as sent; the debrief works out the takeoff and the landing from them. <br />' +
      `**NOTE:** At most ${PROFILE_CHUNK_MAX_SAMPLES} samples a chunk. A column the simulator lacks is left out, never sent as zeros. <br />` +
      '**NOTE:** A chunk sent again with the same `startedAt` is stored once, so a retried chunk is safe. <br />' +
      '**NOTE:** Only the Transponder may send it (`403` otherwise), only for a flight whose captain is the signed-in user (`403`), and only from check-in until the flight is closed (`422`).',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiBody({ type: ReportProfileChunkDto })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiUnprocessableEntityResponse({
    description: 'The flight is not between check-in and closing',
  })
  @AllowClient(SessionClient.Transponder)
  @Post('/:id/profile-recording')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.CabinCrew)
  async run(
    @UuidParam('id') id: string,
    @Body() body: ReportProfileChunkDto,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new RecordProfileChunkCommand(
        request.user.sub,
        toNewProfileChunk(id, body),
      ),
    );
  }
}
