import { Controller, Get, Req } from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { SkipAuth } from '../../../../../../core/http/auth/decorator/skip-auth.decorator';
import { AuthorizedRequest } from '../../../../../../core/http/request/authorized.request';
import {
  FlightPathElement,
  FlightTracking,
} from '../../../../model/flight.model';
import { FlightDoesNotExistError } from '../../../../model/error/flight.error';
import { GetFlightTrackingQuery } from '../../../../application/query/get-flight-tracking.query';
import { GetLivePathQuery } from '../../../../application/query/path/get-live-path.query';

@ApiTags('flight path')
@Controller('api/v1/flight')
export class GetLivePathAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve the live track the receiver holds for a flight',
    description:
      "Every report the receiver holds under the flight's callsign, from check-in to on-block; an empty list before and after. Visitors get a hidden flight's track as not found, like its stored path.",
  })
  @ApiParam({ name: 'id', description: 'Flight unique identifier' })
  @ApiOkResponse({ type: FlightPathElement, isArray: true })
  @ApiNotFoundResponse({ description: 'No such flight, or hidden from you' })
  @ApiBadGatewayResponse({ description: 'The ADS-B receiver did not answer' })
  @Get('/:id/live-path')
  @SkipAuth()
  async run(
    @Req() request: AuthorizedRequest,
    @UuidParam('id') id: string,
  ): Promise<FlightPathElement[]> {
    const tracking = await this.queryBus.execute(
      new GetFlightTrackingQuery(id),
    );

    if (!tracking) {
      throw new FlightDoesNotExistError();
    }

    if (!request.user && tracking === FlightTracking.Disabled) {
      throw new FlightDoesNotExistError();
    }

    return this.queryBus.execute(new GetLivePathQuery(id));
  }
}
