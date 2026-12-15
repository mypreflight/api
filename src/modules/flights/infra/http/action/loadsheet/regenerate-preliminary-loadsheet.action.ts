import { Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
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
import { RegeneratePassengerManifestCommand } from '../../../../application/command/regenerate-passenger-manifest.command';

@ApiTags('flight')
@Controller('api/v1/flight')
export class RegeneratePreliminaryLoadsheetAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Regenerate flight passenger manifest',
    description:
      'Draws the passenger manifest again from the current preliminary loadsheet, against the cabin layout the aircraft has now, and issues the preliminary NOTOC again with it. ' +
      'The loadsheet keeps its figures and its revision. Passengers beyond the seats stay on the loadsheet and the manifest stops at the seats; a cabin split the cabin no longer fits is left out of the seating. ' +
      'A loadsheet with no cabin split records the split its passengers were seated to, when every one of them has a seat. The cargo manifest stays as it is. <br />' +
      '**NOTE:** This action is only allowed until boarding finishes, for a flight that has a preliminary loadsheet. <br />' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({
    name: 'id',
    description: 'Flight unique identifier',
  })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiUnprocessableEntityResponse({
    description:
      'Boarding has finished, or the flight has no preliminary loadsheet to seat the passengers from.',
  })
  @Post('/:id/loadsheet/preliminary/regenerate')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.Operations)
  async run(
    @UuidParam('id') id: string,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    const command = new RegeneratePassengerManifestCommand(
      id,
      request.user.sub,
    );
    await this.commandBus.execute(command);
  }
}
