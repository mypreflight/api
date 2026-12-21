import { Controller, Get, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { GetProfileRecordingQuery } from '../../../../application/query/get-profile-recording.query';
import { ProfileChunkResponse } from '../../../../model/profile-recording.model';

@ApiTags('flight path')
@Controller('api/v1/flight')
export class GetProfileRecordingAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve the takeoff and landing profile recording',
    description:
      'Every chunk the Transponder recorded for the flight, oldest first, as it sent them. Empty for a flight flown without a Transponder that records. <br />' +
      "**NOTE:** Only the flight's captain may read it (`403` otherwise).",
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiOkResponse({ type: ProfileChunkResponse, isArray: true })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @Get('/:id/profile-recording')
  async run(
    @UuidParam('id') id: string,
    @Req() request: AuthorizedRequest,
  ): Promise<ProfileChunkResponse[]> {
    return this.queryBus.execute(
      new GetProfileRecordingQuery(id, request.user.sub),
    );
  }
}
