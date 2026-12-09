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
  ApiConflictResponse,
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
import { GenericConflictResponse } from '../../../../../../core/http/response/conflict.response';
import { Role } from '../../../../../../core/http/auth/decorator/role.decorator';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import { CancelFlightCommand } from '../../../../application/command/cancellation/cancel-flight.command';
import { CancelFlightRequest } from '../../request/cancellation.dto';

@ApiTags('flight actions')
@Controller('api/v1/flight')
export class CancelFlightAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Cancel a flight',
    description:
      'Cancels a flight from check-in until landing, with the reason. The flight is kept as cancelled with its path so far, and counts towards no statistics. Only its captain or operations can cancel it. A flight operations planned can be put back on the schedule as a new flight with `flyAgain`.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @ApiConflictResponse({ type: GenericConflictResponse })
  @ApiUnprocessableEntityResponse({
    description:
      'The flight is not between check-in and landing, or it is the pilot’s own import and cannot be flown again',
  })
  @Post('/:id/cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Role(UserRole.CabinCrew, UserRole.Operations)
  async run(
    @UuidParam('id') id: string,
    @Req() request: AuthorizedRequest,
    @Body() body: CancelFlightRequest,
  ): Promise<void> {
    const command = new CancelFlightCommand(
      id,
      request.user,
      body.reason,
      body.note ?? null,
      body.flyAgain ?? false,
    );
    await this.commandBus.execute(command);
  }
}
