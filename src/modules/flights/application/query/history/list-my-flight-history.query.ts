import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import { MyFlightHistoryEntry } from '../../../model/my-flight-history.model';

export class ListMyFlightHistoryQuery extends Query<MyFlightHistoryEntry[]> {
  constructor(public readonly captainId: string) {
    super();
  }
}

@QueryHandler(ListMyFlightHistoryQuery)
export class ListMyFlightHistoryHandler implements IQueryHandler<ListMyFlightHistoryQuery> {
  constructor(private readonly repository: FlightsRepository) {}

  execute(query: ListMyFlightHistoryQuery): Promise<MyFlightHistoryEntry[]> {
    return this.repository.findMyFlightHistory(query.captainId);
  }
}
