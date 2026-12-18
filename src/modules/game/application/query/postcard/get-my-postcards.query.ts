import { IQueryHandler, Query, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { UserPostcardsRepository } from '../../../infra/database/postcard/user-postcards.repository';
import { PostcardsRepository } from '../../../infra/database/postcard/postcards.repository';
import { GetMyPostcardsResponse } from '../../../model/postcard/postcard.model';
import { toMyPostcard } from '../../../model/postcard/mapper/my-postcard.mapper';
import { GetMyCityLandingsQuery } from '../../../../statistics/application/query/get-my-city-landings.query';

export class GetMyPostcardsQuery extends Query<GetMyPostcardsResponse> {
  constructor(public readonly userId: string) {
    super();
  }
}

@QueryHandler(GetMyPostcardsQuery)
export class GetMyPostcardsHandler implements IQueryHandler<GetMyPostcardsQuery> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly userPostcards: UserPostcardsRepository,
    private readonly postcards: PostcardsRepository,
  ) {}

  async execute(query: GetMyPostcardsQuery): Promise<GetMyPostcardsResponse> {
    const held = await this.userPostcards.listForUser(query.userId);
    const total = await this.postcards.count();
    const landings = await this.queryBus.execute(
      new GetMyCityLandingsQuery(query.userId),
    );
    const landingsByCity = new Map(
      landings.map((entry) => [entry.cityId, entry]),
    );

    return {
      postcards: held.map((entry) =>
        toMyPostcard(entry, landingsByCity.get(entry.postcard.city.id)),
      ),
      total,
    };
  }
}
