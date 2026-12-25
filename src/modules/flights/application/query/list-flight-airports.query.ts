import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AirportType } from '../../../airports/model/airport.model';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { FlightAirport } from '../../infra/http/request/flight-list-v2.dto';
import { FlightPhase } from '../../model/flight.model';

export class ListFlightAirportsQuery extends Query<FlightAirport[]> {
  constructor(
    public readonly phase?: FlightPhase,
    public readonly type?: AirportType,
  ) {
    super();
  }
}

@QueryHandler(ListFlightAirportsQuery)
export class ListFlightAirportsHandler implements IQueryHandler<ListFlightAirportsQuery> {
  constructor(private readonly repository: FlightsRepository) {}

  async execute(query: ListFlightAirportsQuery): Promise<FlightAirport[]> {
    return this.repository.findAirportsOfFlights(query.phase, query.type);
  }
}
