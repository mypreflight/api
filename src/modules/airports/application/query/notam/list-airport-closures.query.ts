import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AirportNotamsRepository } from '../../../infra/database/airport-notams.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { NotamFeedRepository } from '../../../infra/database/notam-feed.repository';
import { GetAirportClosuresResponse } from '../../../model/airport-notam.model';
import { notamsCheckedAt } from '../../../model/calculation/notam-feed.calculation';
import { withoutTests } from '../../../model/calculation/notam-tests.calculation';
import { withoutTwins } from '../../../model/calculation/notam-twins.calculation';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { toAirportClosures } from '../../../model/mapper/airport-closures.mapper';

export class ListAirportClosuresQuery extends Query<GetAirportClosuresResponse> {
  constructor(
    public readonly airportId: string,
    public readonly at: Date,
  ) {
    super();
  }
}

@QueryHandler(ListAirportClosuresQuery)
export class ListAirportClosuresHandler implements IQueryHandler<ListAirportClosuresQuery> {
  constructor(
    private readonly notamsRepository: AirportNotamsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly feedRepository: NotamFeedRepository,
  ) {}

  async execute({
    airportId,
    at,
  }: ListAirportClosuresQuery): Promise<GetAirportClosuresResponse> {
    const position = await this.airportsRepository.findPosition(airportId);

    if (position === null) {
      throw new AirportNotFoundError();
    }

    const [notams, loadedAt, progress] = await Promise.all([
      this.notamsRepository.findActiveByAirportId(airportId),
      this.notamsRepository.findNotamsLoadedAt(airportId),
      this.feedRepository.listProgress(),
    ]);

    return {
      at,
      checkedAt:
        loadedAt === null ? null : notamsCheckedAt(progress, new Date()),
      ...toAirportClosures(withoutTwins(withoutTests(notams)), at, position),
    };
  }
}
