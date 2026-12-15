import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import { FlightLoadsheet } from '../../model/loadsheet.model';

export class GetFinalLoadsheetQuery extends Query<FlightLoadsheet | null> {
  constructor(public readonly flightId: string) {
    super();
  }
}

@QueryHandler(GetFinalLoadsheetQuery)
export class GetFinalLoadsheetHandler implements IQueryHandler<GetFinalLoadsheetQuery> {
  constructor(private readonly repository: FlightLoadsheetsRepository) {}

  async execute(
    query: GetFinalLoadsheetQuery,
  ): Promise<FlightLoadsheet | null> {
    return this.repository.findFinal(query.flightId);
  }
}
