import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import { FlightLoadsheet } from '../../model/loadsheet.model';

export class GetCurrentLoadsheetQuery extends Query<FlightLoadsheet | null> {
  constructor(public readonly flightId: string) {
    super();
  }
}

@QueryHandler(GetCurrentLoadsheetQuery)
export class GetCurrentLoadsheetHandler implements IQueryHandler<GetCurrentLoadsheetQuery> {
  constructor(private readonly repository: FlightLoadsheetsRepository) {}

  async execute(
    query: GetCurrentLoadsheetQuery,
  ): Promise<FlightLoadsheet | null> {
    return this.repository.findLatest(query.flightId);
  }
}
