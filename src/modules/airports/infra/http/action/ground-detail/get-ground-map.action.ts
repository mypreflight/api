import { Controller, Get, Res, UseInterceptors } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { QueryBus } from '@nestjs/cqrs';
import type { Response } from 'express';
import { EdgeCacheInterceptor } from '../../../../../../core/cache/edge-cache.interceptor';
import { SkipAuth } from '../../../../../../core/http/auth/decorator/skip-auth.decorator';
import { GenericBadRequestResponse } from '../../../../../../core/http/response/bad-request.response';
import { GenericNotFoundResponse } from '../../../../../../core/http/response/not-found.response';
import { UuidParam } from '../../../../../../core/validation/uuid.param';
import { GetGroundMapQuery } from '../../../../application/query/ground-detail/get-ground-map.query';
import {
  EMPTY_GROUND_DETAIL,
  GroundDetail,
} from '../../../../model/ground-detail.model';

const FRESH_SECONDS = 5 * 60;
const SHOWN_WHILE_CHECKING_SECONDS = 7 * 24 * 60 * 60;

/** An opened airport is drawn from the browser's copy, then checked. */
const KEPT_BY_BROWSER = `public, max-age=${FRESH_SECONDS}, stale-while-revalidate=${SHOWN_WHILE_CHECKING_SECONDS}`;

/** An airport without detail is asked for again, so an import shows at once. */
const CHECKED_EVERY_TIME = 'no-cache';

@ApiTags('airport ground detail')
@Controller('api/v1/airport/:airportId/ground-map')
export class GetGroundMapAction {
  constructor(private readonly queryBus: QueryBus) {}

  @ApiOperation({
    summary: 'Retrieve the airport ground as the map draws it',
    description:
      'Returns the taxiways, holding points, stand lines, aprons and the rest in one answer, each where it ' +
      'should be drawn: where Operations put it by hand, otherwise where OpenStreetMap has it.\n\n' +
      'Every section is empty when nothing was imported for the airport.\n\n' +
      'The browser may keep the answer: it is fresh for 5 minutes, and for a week after that it may be shown ' +
      'while a newer one is asked for. `If-None-Match` answers `304` when nothing changed.',
  })
  @ApiParam({ name: 'airportId', description: 'Airport unique identifier' })
  @ApiOkResponse({ type: GroundDetail })
  @ApiBadRequestResponse({ type: GenericBadRequestResponse })
  @ApiNotFoundResponse({ type: GenericNotFoundResponse })
  @SkipAuth()
  @UseInterceptors(EdgeCacheInterceptor)
  @Get()
  async run(
    @UuidParam('airportId') airportId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<GroundDetail> {
    const map = await this.queryBus.execute(new GetGroundMapQuery(airportId));

    response.setHeader(
      'Cache-Control',
      map === null ? CHECKED_EVERY_TIME : KEPT_BY_BROWSER,
    );

    return map ?? EMPTY_GROUND_DETAIL;
  }
}
