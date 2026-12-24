import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AirportNotamsRepository } from '../../../infra/database/airport-notams.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { NotamFeedRepository } from '../../../infra/database/notam-feed.repository';
import { GetAirportNotamResponse } from '../../../model/airport-notam.model';
import { scheduleOf } from '../../../model/calculation/closure-times.calculation';
import { notamsCheckedAt } from '../../../model/calculation/notam-feed.calculation';
import { withoutTests } from '../../../model/calculation/notam-tests.calculation';
import { withoutTwins } from '../../../model/calculation/notam-twins.calculation';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { readNotamFacts } from '../../../model/mapper/notam-facts.mapper';
import { NotamSource } from '../../../model/notam-feed.model';

export class ListAirportNotamsQuery extends Query<GetAirportNotamResponse[]> {
  constructor(public readonly airportId: string) {
    super();
  }
}

@QueryHandler(ListAirportNotamsQuery)
export class ListAirportNotamsHandler implements IQueryHandler<ListAirportNotamsQuery> {
  constructor(
    private readonly notamsRepository: AirportNotamsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly feedRepository: NotamFeedRepository,
  ) {}

  async execute(
    query: ListAirportNotamsQuery,
  ): Promise<GetAirportNotamResponse[]> {
    if (!(await this.airportsRepository.exists(query.airportId))) {
      throw new AirportNotFoundError();
    }

    const [notams, progress] = await Promise.all([
      this.notamsRepository.findActiveByAirportId(query.airportId),
      this.feedRepository.listProgress(),
    ]);
    const checkedAt = notamsCheckedAt(progress, new Date());

    return withoutTwins(withoutTests(notams)).map((notam) => ({
      ...notam,
      dateImported:
        notam.source === NotamSource.Faa &&
        checkedAt !== null &&
        checkedAt > notam.dateImported
          ? checkedAt
          : notam.dateImported,
      schedule: scheduleOf(notam),
      ...readNotamFacts({
        text: notam.text,
        qcode: notam.qcode,
        issuedAt: notam.dateCreated,
      }),
    }));
  }
}
