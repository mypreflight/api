import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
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
} from '@nestjs/swagger';
import { CommandBus } from '@nestjs/cqrs';
import { AllowClient } from '../../../../../../core/http/auth/decorator/allow-client.decorator';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { ForbiddenResponse } from '../../../../../../core/http/response/forbidden.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UnauthorizedResponse } from '../../../../../../core/http/response/unauthorized.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { SessionClient } from '../../../../../auth/model/session-client.model';
import { RequestAirportWeatherCommand } from '../../../../application/command/weather/request-airport-weather.command';

@ApiTags('airport weather')
@Controller('api/v1/airport/:airportId/weather/refresh')
export class RefreshWeatherAction {
  constructor(private readonly commandBus: CommandBus) {}

  @ApiOperation({
    summary: 'Bring the weather of an airport up to date',
    description:
      'Asks every source for the weather of an airport no flight is using, which nothing else refreshes, and answers ' +
      'once it is stored. It asks at most once every 5 minutes for an airport and answers at once in between, as it ' +
      'does for an airport a flight is using.\n\n' +
      '**NOTE:** This endpoint is available to the web app and MyPreflight Maps, not to the Transponder.',
  })
  @ApiBearerAuth('jwt')
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiNoContentResponse({ description: 'The weather is as recent as it gets' })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiUnauthorizedResponse({ type: UnauthorizedResponse })
  @ApiForbiddenResponse({ type: ForbiddenResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @AllowClient(SessionClient.Web, SessionClient.Maps)
  async run(@UuidParam('airportId') airportId: string): Promise<void> {
    const command = new RequestAirportWeatherCommand(airportId);

    await this.commandBus.execute(command);
  }
}
