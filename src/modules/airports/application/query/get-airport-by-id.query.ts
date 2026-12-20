import { Query, QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { GetAirportResponse } from '../../infra/http/request/airport.dto';
import { AirportsRepository } from '../../infra/database/airports.repository';
import { toAirportResponse } from './list-all-airports.query';
import { AirportNotFoundError } from '../../model/error/airport.error';

export class GetAirportByIdQuery extends Query<GetAirportResponse> {
  constructor(public readonly airportId: string) {
    super();
  }
}

@QueryHandler(GetAirportByIdQuery)
export class GetAirportByIdHandler implements IQueryHandler<GetAirportByIdQuery> {
  constructor(private readonly repository: AirportsRepository) {}

  async execute(query: GetAirportByIdQuery): Promise<GetAirportResponse> {
    const airport = await this.repository.findOneBy({ id: query.airportId });

    if (!airport) {
      throw new AirportNotFoundError();
    }

    return toAirportResponse(airport);
  }
}
