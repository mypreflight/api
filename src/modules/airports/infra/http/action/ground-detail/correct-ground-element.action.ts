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
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiBody,
  ApiNoContentResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { UserRole } from '../../../../../users/model/user-role.model';
import { CorrectGroundElementCommand } from '../../../../application/command/ground-detail/correct-ground-element.command';
import { CorrectGroundElementRequest } from '../../request/ground-detail.dto';

@ApiTags('airport ground detail')
@Controller('api/v1/airport/:airportId/ground-detail/correction')
export class CorrectGroundElementAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Correct where an element of the ground detail is',
    description:
      'Puts one element where the request says, in place of where OpenStreetMap has it. The correction is kept ' +
      'apart from what was imported, so reading OpenStreetMap again never overwrites it, and correcting the same ' +
      'element again replaces it.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiBody({ type: CorrectGroundElementRequest })
  @ApiNoContentResponse({ description: 'The element was corrected' })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({
    type: GenericNotFoundResponse,
    description: 'The airport or the element does not exist',
  })
  @ApiUnprocessableEntityResponse({
    description: 'The lines do not fit the element',
  })
  @Put()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.Operations)
  async run(
    @Req() request: AuthorizedRequest,
    @UuidParam('airportId') airportId: string,
    @Body() body: CorrectGroundElementRequest,
  ): Promise<void> {
    const command = new CorrectGroundElementCommand(
      airportId,
      body.section,
      body.elementId,
      body.lines,
      request.user.sub,
    );
    await this.commandBus.execute(command);
  }
}
