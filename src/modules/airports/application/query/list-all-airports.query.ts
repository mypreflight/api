import { Query, QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import {
  AirportsRepository,
  AirportView,
} from '../../infra/database/airports.repository';
import { toCountryRef } from '../../../countries/model/mapper/country.mapper';
import { Continent, Coordinates, DataQuality } from '../../model/airport.model';
import { OsmPullFailureReason } from '../../model/osm-pull.model';
import {
  AirportListFilters,
  GetAirportResponse,
} from '../../infra/http/request/airport.dto';

export class ListAllAirportsQuery extends Query<GetAirportResponse[]> {
  constructor(public readonly filters: AirportListFilters) {
    super();
  }
}

@QueryHandler(ListAllAirportsQuery)
export class ListAllAirportsHandler implements IQueryHandler<ListAllAirportsQuery> {
  constructor(private readonly repository: AirportsRepository) {}

  async execute(query: ListAllAirportsQuery): Promise<GetAirportResponse[]> {
    const airports = await this.repository.findAll(query.filters);

    return airports.map(toAirportResponse);
  }
}

export function toAirportResponse(airport: AirportView): GetAirportResponse {
  const { osmUpdateAttemptedAt, osmUpdateFailure, ...fields } = airport;

  return {
    ...fields,
    location: airport.location as unknown as Coordinates,
    country: toCountryRef(airport.country),
    continent: airport.continent as Continent,
    dataQuality: airport.dataQuality as DataQuality,
    shape: airport.shape as unknown as Coordinates[] | null,
    osmUpdateFailure:
      osmUpdateFailure === null || osmUpdateAttemptedAt === null
        ? null
        : {
            reason: osmUpdateFailure as OsmPullFailureReason,
            failedAt: osmUpdateAttemptedAt,
          },
  };
}
