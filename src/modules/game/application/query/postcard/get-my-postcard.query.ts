import { IQueryHandler, Query, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { UserPostcardsRepository } from '../../../infra/database/postcard/user-postcards.repository';
import { MyPostcard } from '../../../model/postcard/postcard.model';
import { PostcardNotFoundError } from '../../../model/postcard/error/postcard.error';
import { toMyPostcard } from '../../../model/postcard/mapper/my-postcard.mapper';
import { GetMyCityLandingsQuery } from '../../../../statistics/application/query/get-my-city-landings.query';

export class GetMyPostcardQuery extends Query<MyPostcard> {
  constructor(
    public readonly userId: string,
    public readonly postcardId: string,
  ) {
    super();
  }
}

@QueryHandler(GetMyPostcardQuery)
export class GetMyPostcardHandler implements IQueryHandler<GetMyPostcardQuery> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly repository: UserPostcardsRepository,
  ) {}

  async execute(query: GetMyPostcardQuery): Promise<MyPostcard> {
    const held = await this.repository.findHeld(query.userId, query.postcardId);

    if (!held) {
      throw new PostcardNotFoundError();
    }

    const landings = await this.queryBus.execute(
      new GetMyCityLandingsQuery(query.userId),
    );

    return toMyPostcard(
      held,
      landings.find((entry) => entry.cityId === held.postcard.city.id),
    );
  }
}
