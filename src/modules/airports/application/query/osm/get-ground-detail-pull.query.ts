import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { OsmPullJobsRepository } from '../../../infra/cache/osm-pull-jobs.repository';
import { AirportGroundDetailsRepository } from '../../../infra/database/airport-ground-details.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { GroundDetailPullState } from '../../../model/ground-detail.model';
import { toGroundDetailPullState } from '../../../model/mapper/osm-pull.mapper';
import { OsmPullKind } from '../../../model/osm-pull.model';

export class GetGroundDetailPullQuery extends Query<GroundDetailPullState> {
  constructor(public readonly airportId: string) {
    super();
  }
}

@QueryHandler(GetGroundDetailPullQuery)
export class GetGroundDetailPullHandler implements IQueryHandler<GetGroundDetailPullQuery> {
  constructor(
    private readonly airportsRepository: AirportsRepository,
    private readonly jobs: OsmPullJobsRepository,
    private readonly groundDetails: AirportGroundDetailsRepository,
  ) {}

  async execute(
    query: GetGroundDetailPullQuery,
  ): Promise<GroundDetailPullState> {
    const { airportId } = query;

    await this.airportsRepository.findById(airportId);

    // The job is removed once the detail is stored, so it is read first: an
    // idle answer never misses what the pull it followed has stored.
    const job = await this.jobs.find(airportId, OsmPullKind.GroundDetail);
    const stored = await this.groundDetails.findOneByAirportId(airportId);

    return toGroundDetailPullState(airportId, job, stored, new Date());
  }
}
