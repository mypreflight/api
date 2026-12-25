import { Query, QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import {
  AirportsRepository,
  AirportView,
  AirportWithoutOutlineView,
} from '../../infra/database/airports.repository';
import { toCountryRef } from '../../../countries/model/mapper/country.mapper';
import {
  AerodromeType,
  Continent,
  Coordinates,
  DataQuality,
} from '../../model/airport.model';
import { toAnnualPassengers } from '../../model/mapper/annual-passengers.mapper';
import { OsmPullFailureReason } from '../../model/osm-pull.model';
import {
  AirportListFilters,
  GetAirportResponse,
  ListedAirportResponse,
} from '../../infra/http/request/airport.dto';

export class ListAllAirportsQuery extends Query<ListedAirportResponse[]> {
  constructor(public readonly filters: AirportListFilters) {
    super();
  }
}

@QueryHandler(ListAllAirportsQuery)
export class ListAllAirportsHandler implements IQueryHandler<ListAllAirportsQuery> {
  constructor(private readonly repository: AirportsRepository) {}

  async execute(query: ListAllAirportsQuery): Promise<ListedAirportResponse[]> {
    const airports = await this.repository.findAll(query.filters);

    return airports.map(toListedAirport);
  }
}

export function toAirportResponse(airport: AirportView): GetAirportResponse {
  const { shape, ...listed } = airport;

  return {
    ...toListedAirport(listed),
    shape: shape as unknown as Coordinates[] | null,
  };
}

function toListedAirport(
  airport: AirportWithoutOutlineView,
): ListedAirportResponse {
  const {
    osmUpdateAttemptedAt,
    osmUpdateFailure,
    annualPassengers,
    annualPassengersYear,
    annualPassengersSource,
    ...fields
  } = airport;

  return {
    ...fields,
    location: airport.location as unknown as Coordinates,
    country: toCountryRef(airport.country),
    continent: airport.continent as Continent,
    dataQuality: airport.dataQuality as DataQuality,
    aerodromeType: airport.aerodromeType as AerodromeType | null,
    annualPassengers: toAnnualPassengers({
      annualPassengers,
      annualPassengersYear,
      annualPassengersSource,
    }),
    osmUpdateFailure:
      osmUpdateFailure === null || osmUpdateAttemptedAt === null
        ? null
        : {
            reason: osmUpdateFailure as OsmPullFailureReason,
            failedAt: osmUpdateAttemptedAt,
          },
  };
}
