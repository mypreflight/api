import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { GroundHandlingRepository } from '../../infra/database/repository/ground-handling.repository';
import {
  GroundHandlingResponse,
  toGroundHandlingResponse,
} from '../../infra/http/request/ground-handling.dto';

export class ListGroundHandlingQuery extends Query<GroundHandlingResponse[]> {
  constructor(public readonly flightId: string) {
    super();
  }
}

@QueryHandler(ListGroundHandlingQuery)
export class ListGroundHandlingHandler implements IQueryHandler<ListGroundHandlingQuery> {
  constructor(private readonly repository: GroundHandlingRepository) {}

  async execute(
    query: ListGroundHandlingQuery,
  ): Promise<GroundHandlingResponse[]> {
    const handlings = await this.repository.listForFlight(query.flightId);

    return handlings.map(toGroundHandlingResponse);
  }
}
