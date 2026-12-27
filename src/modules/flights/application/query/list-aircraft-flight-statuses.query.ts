import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { FlightStatus } from '../../model/flight.model';

export class ListAircraftFlightStatusesQuery extends Query<FlightStatus[]> {
  constructor(public readonly aircraftId: string) {
    super();
  }
}

@QueryHandler(ListAircraftFlightStatusesQuery)
export class ListAircraftFlightStatusesHandler implements IQueryHandler<ListAircraftFlightStatusesQuery> {
  constructor(private readonly repository: FlightsRepository) {}

  async execute(
    query: ListAircraftFlightStatusesQuery,
  ): Promise<FlightStatus[]> {
    return this.repository.listStatusesByAircraftId(query.aircraftId);
  }
}
