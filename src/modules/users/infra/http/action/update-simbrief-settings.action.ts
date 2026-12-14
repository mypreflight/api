import { Body, Controller, Patch, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { UpdateSimbriefSettingsDto } from '../request/update-simbrief-settings.dto';
import { SimbriefSettings } from '../../../model/simbrief-settings.model';
import { UpdateSimbriefSettingsCommand } from '../../../application/command/update-simbrief-settings.command';
import { GetUserSimbriefSettingsQuery } from '../../../application/query/get-user-simbrief-settings.query';
import { GenericBadRequestResponse } from '../../../../../core/http/response/bad-request.response';
import { UnauthorizedResponse } from '../../../../../core/http/response/unauthorized.response';
import { AuthorizedRequest } from '../../../../../core/http/request/authorized.request';
import { ForbiddenResponse } from '../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../core/http/auth/decorator/role.decorator';
import { UserRole } from '../../../model/user-role.model';

@ApiTags('user')
@Controller('/api/v1/user')
export class UpdateSimbriefSettingsAction {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @ApiOperation({
    summary: 'Update own SimBrief settings',
    description:
      'Changes how the signed-in pilot wants their SimBrief plans imported. Settings left out of the request stay as they are.',
  })
  @ApiBearerAuth('jwt')
  @ApiBody({ type: UpdateSimbriefSettingsDto })
  @ApiOkResponse({ type: SimbriefSettings })
  @ApiBadRequestResponse({
    description: 'Request validation failed',
    type: GenericBadRequestResponse<UpdateSimbriefSettingsDto>,
  })
  @ApiUnauthorizedResponse({
    description: 'User is not authorized (token is missing)',
    type: UnauthorizedResponse,
  })
  @ApiForbiddenResponse({
    description: 'Only pilots can use this',
    type: ForbiddenResponse,
  })
  @Patch('/me/simbrief-settings')
  @Role(UserRole.CabinCrew)
  async run(
    @Body() body: UpdateSimbriefSettingsDto,
    @Req() request: AuthorizedRequest,
  ): Promise<SimbriefSettings> {
    const userId = request.user.sub;

    const command = new UpdateSimbriefSettingsCommand(userId, body);
    await this.commandBus.execute(command);

    const query = new GetUserSimbriefSettingsQuery(userId);

    return this.queryBus.execute(query);
  }
}
