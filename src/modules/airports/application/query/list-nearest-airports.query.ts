import { Query, QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { AirportsRepository } from '../../infra/database/airports.repository';
import {
  RunwaysRepository,
  RunwayView,
} from '../../infra/database/runways.repository';
import { GetNearestAirportResponse } from '../../infra/http/request/airport.dto';
import { Coordinates } from '../../model/airport.model';
import { nearestAirports } from '../../model/calculation/nearest-airports.calculation';
import { toAirportResponse } from './list-all-airports.query';
import { toRunwayResponse } from './runway/get-runway-by-id.query';

export class ListNearestAirportsQuery extends Query<
  GetNearestAirportResponse[]
> {
  constructor(
    public readonly point: Coordinates,
    public readonly limit: number,
  ) {
    super();
  }
}

@QueryHandler(ListNearestAirportsQuery)
export class ListNearestAirportsHandler implements IQueryHandler<ListNearestAirportsQuery> {
  constructor(
    private readonly airportsRepository: AirportsRepository,
    private readonly runwaysRepository: RunwaysRepository,
  ) {}

  async execute(
    query: ListNearestAirportsQuery,
  ): Promise<GetNearestAirportResponse[]> {
    const candidates = await this.airportsRepository.findLocations();
    const nearest = nearestAirports(query.point, candidates, query.limit);
    const airportIds = nearest.map(({ airportId }) => airportId);

    const [airports, runways] = await Promise.all([
      this.airportsRepository.findAllByIds(airportIds),
      this.runwaysRepository.findAllByAirportIds(airportIds),
    ]);

    const airportsById = new Map(
      airports.map((airport) => [airport.id, airport]),
    );
    const runwaysByAirport = groupByAirport(runways);

    // An airport removed after its location was read is left out.
    return nearest.flatMap(({ airportId, distanceNm }) => {
      const airport = airportsById.get(airportId);

      if (!airport) {
        return [];
      }

      return [
        {
          ...toAirportResponse(airport),
          distanceNm,
          runways: (runwaysByAirport.get(airportId) ?? []).map(
            toRunwayResponse,
          ),
        },
      ];
    });
  }
}

function groupByAirport(runways: RunwayView[]): Map<string, RunwayView[]> {
  const byAirport = new Map<string, RunwayView[]>();

  for (const runway of runways) {
    byAirport.set(runway.airportId, [
      ...(byAirport.get(runway.airportId) ?? []),
      runway,
    ]);
  }

  return byAirport;
}
