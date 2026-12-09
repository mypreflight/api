import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { AbandonedFlights } from '../../model/abandoned-flight.model';

export class ListAbandonedFlightsQuery extends Query<AbandonedFlights> {
  constructor(public readonly before: Date) {
    super();
  }
}

@QueryHandler(ListAbandonedFlightsQuery)
export class ListAbandonedFlightsHandler implements IQueryHandler<ListAbandonedFlightsQuery> {
  constructor(private readonly repository: FlightsRepository) {}

  async execute(query: ListAbandonedFlightsQuery): Promise<AbandonedFlights> {
    return this.repository.findAbandoned(query.before);
  }
}
