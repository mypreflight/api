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
import { RegeneratePreliminaryLoadsheetCommand } from '../../../../application/command/regenerate-preliminary-loadsheet.command';

@ApiTags('flight')
@Controller('api/v1/flight')
export class RegeneratePreliminaryLoadsheetAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Regenerate flight preliminary loadsheet',
    description:
      'Issues the current preliminary loadsheet again as a new revision, against the cabin layout the aircraft has now: ' +
      'passengers beyond its seats are offloaded, and their mass at the planned passenger mass comes off the payload and the zero fuel weight; a cabin split it no longer fits is dropped. ' +
      'The passenger and cargo manifests and the preliminary NOTOC are drawn again from it. <br />' +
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
      'Boarding has finished, or the flight has no preliminary loadsheet to issue again.',
  })
  @Post('/:id/loadsheet/preliminary/regenerate')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.Operations)
  async run(
    @UuidParam('id') id: string,
    @Req() request: AuthorizedRequest,
  ): Promise<void> {
    const command = new RegeneratePreliminaryLoadsheetCommand(
      id,
      request.user.sub,
    );
    await this.commandBus.execute(command);
  }
}
