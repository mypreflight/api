import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { TransponderStatusRepository } from '../../infra/cache/transponder-status.repository';
import {
  TransponderStatusResponse,
  toTransponderStatusResponse,
} from '../../infra/http/request/transponder-status.dto';

export class GetTransponderStatusQuery extends Query<TransponderStatusResponse | null> {
  constructor(public readonly flightId: string) {
    super();
  }
}

@QueryHandler(GetTransponderStatusQuery)
export class GetTransponderStatusHandler implements IQueryHandler<GetTransponderStatusQuery> {
  constructor(private readonly repository: TransponderStatusRepository) {}

  async execute(
    query: GetTransponderStatusQuery,
  ): Promise<TransponderStatusResponse | null> {
    const status = await this.repository.find(query.flightId);

    return status === null
      ? null
      : toTransponderStatusResponse(status, new Date());
  }
}
