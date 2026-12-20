import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { MyAircraftHistoryEntry } from '../../model/my-aircraft-history.model';
import { UserAircraftRepository } from '../../infra/database/repository/user-aircraft.repository';

export class ListMyAircraftHistoryQuery extends Query<
  MyAircraftHistoryEntry[]
> {
  constructor(public readonly userId: string) {
    super();
  }
}

@QueryHandler(ListMyAircraftHistoryQuery)
export class ListMyAircraftHistoryHandler implements IQueryHandler<ListMyAircraftHistoryQuery> {
  constructor(
    private readonly userAircraftRepository: UserAircraftRepository,
  ) {}

  execute(
    query: ListMyAircraftHistoryQuery,
  ): Promise<MyAircraftHistoryEntry[]> {
    return this.userAircraftRepository.findHistoryByUser(query.userId);
  }
}
