import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { OsmPullJobsRepository } from '../../../infra/cache/osm-pull-jobs.repository';
import { OsmAirportDataService } from '../../../infra/service/osm-airport-data.service';
import { toAirportOsmPullState } from '../../../model/mapper/osm-pull.mapper';
import {
  AirportOsmPullState,
  OsmPullKind,
} from '../../../model/osm-pull.model';

export class GetAirportOsmPullQuery extends Query<AirportOsmPullState> {
  constructor(public readonly airportId: string) {
    super();
  }
}

@QueryHandler(GetAirportOsmPullQuery)
export class GetAirportOsmPullHandler implements IQueryHandler<GetAirportOsmPullQuery> {
  constructor(
    private readonly airportsRepository: AirportsRepository,
    private readonly jobs: OsmPullJobsRepository,
    private readonly osmAirportData: OsmAirportDataService,
  ) {}

  async execute(query: GetAirportOsmPullQuery): Promise<AirportOsmPullState> {
    const { airportId } = query;

    await this.airportsRepository.findById(airportId);

    const [job, retained] = await Promise.all([
      this.jobs.find(airportId, OsmPullKind.Infrastructure),
      this.osmAirportData.retained(airportId),
    ]);

    return toAirportOsmPullState(airportId, job, retained !== null, new Date());
  }
}
