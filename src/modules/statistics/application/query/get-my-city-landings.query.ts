import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { UserCityVisitRepository } from '../../infra/database/user-city-visit.repository';
import { CityLandings } from '../../model/statistics.model';

export class GetMyCityLandingsQuery extends Query<CityLandings[]> {
  constructor(public readonly userId: string) {
    super();
  }
}

@QueryHandler(GetMyCityLandingsQuery)
export class GetMyCityLandingsHandler implements IQueryHandler<GetMyCityLandingsQuery> {
  constructor(private readonly repository: UserCityVisitRepository) {}

  execute(query: GetMyCityLandingsQuery): Promise<CityLandings[]> {
    return this.repository.summarizeLandingsByCity(query.userId);
  }
}
