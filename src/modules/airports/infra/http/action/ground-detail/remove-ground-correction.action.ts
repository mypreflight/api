import { Controller, Delete, HttpCode, HttpStatus, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiNoContentResponse,
} from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { UserRole } from '../../../../../users/model/user-role.model';
import { RemoveGroundCorrectionCommand } from '../../../../application/command/ground-detail/remove-ground-correction.command';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';

@ApiTags('airport ground detail')
@Controller('api/v1/airport/:airportId/ground-detail/correction/:correctionId')
export class RemoveGroundCorrectionAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary:
      'Put an element of the ground detail back where OpenStreetMap has it',
    description:
      'Removes the correction of one element. What was imported is not touched.\n\n' +
      '**NOTE:** This endpoint is only available for users with `operations` role.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiParam({
    name: 'correctionId',
    description: 'Correction unique identifier',
  })
  @ApiNoContentResponse({ description: 'The correction was removed' })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.Operations)
  async run(
    @Req() request: AuthorizedRequest,
    @UuidParam('airportId') airportId: string,
    @UuidParam('correctionId') correctionId: string,
  ): Promise<void> {
    const command = new RemoveGroundCorrectionCommand(
      airportId,
      correctionId,
      request.user.sub,
    );
    await this.commandBus.execute(command);
  }
}
