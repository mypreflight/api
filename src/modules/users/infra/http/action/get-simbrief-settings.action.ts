import { Controller, Get, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { SimbriefSettings } from '../../../model/simbrief-settings.model';
import { GetUserSimbriefSettingsQuery } from '../../../application/query/get-user-simbrief-settings.query';
import { UnauthorizedResponse } from '../../../../../core/http/response/unauthorized.response';
import { AuthorizedRequest } from '../../../../../core/http/request/authorized.request';
import { ForbiddenResponse } from '../../../../../core/http/response/forbidden.response';
import { Role } from '../../../../../core/http/auth/decorator/role.decorator';
import { UserRole } from '../../../model/user-role.model';

@ApiTags('user')
@Controller('/api/v1/user')
export class GetSimbriefSettingsAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Get own SimBrief settings',
    description:
      'Returns how the signed-in pilot wants their SimBrief plans imported.',
  })
  @ApiBearerAuth('jwt')
  @ApiOkResponse({ type: SimbriefSettings })
  @ApiUnauthorizedResponse({
    description: 'User is not authorized (token is missing)',
    type: UnauthorizedResponse,
  })
  @ApiForbiddenResponse({
    description: 'Only pilots can use this',
    type: ForbiddenResponse,
  })
  @Get('/me/simbrief-settings')
  @Role(UserRole.CabinCrew)
  async run(@Req() request: AuthorizedRequest): Promise<SimbriefSettings> {
    const query = new GetUserSimbriefSettingsQuery(request.user.sub);

    return this.queryBus.execute(query);
  }
}
