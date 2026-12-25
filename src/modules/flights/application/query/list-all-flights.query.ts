import {
  FlightServiceType,
  FlightSource,
  FlightStatus,
  FlightTracking,
} from '../../model/flight.model';
import { QueryHandler, Query, IQueryHandler, QueryBus } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { GetPilotQuery } from '../../../users/application/query/get-pilot.query';
import { FlightPilotDto } from '../../../users/infra/http/request/get-user.dto';
import {
  AirportType,
  AirportWithType,
  Continent,
  Coordinates,
  DataQuality,
} from '../../../airports/model/airport.model';
import { GetFlightResponse } from '../../infra/http/request/flight.dto';
import { FlightListCriteria } from '../../infra/http/request/flight-list-v2.dto';
import { FlightsWithNotocQuery } from '../../../manifest/application/query/has-flight-notoc.query';
import { assertScheduledDaysInOrder } from '../../model/policy/flight-list.policy';
import { toCountryRef } from '../../../countries/model/mapper/country.mapper';

type ListAllFlightsResult = {
  flights: GetFlightResponse[];
  totalCount: number;
};

export class ListAllFlightsQuery extends Query<ListAllFlightsResult> {
  constructor(
    public readonly onlyPublic: boolean,
    public readonly filters?: FlightListCriteria,
    public readonly captainId: string | null = null,
  ) {
    super();
  }
}

@QueryHandler(ListAllFlightsQuery)
export class ListAllFlightsHandler implements IQueryHandler<ListAllFlightsQuery> {
  constructor(
    private repository: FlightsRepository,
    private readonly queryBus: QueryBus,
  ) {}

  async execute(query: ListAllFlightsQuery) {
    assertScheduledDaysInOrder(
      query.filters?.scheduledFrom,
      query.filters?.scheduledTo,
    );

    const { flights, totalCount } = await this.repository.findAll(
      query.filters,
      query.onlyPublic,
      query.captainId,
    );

    const [pilotsById, flightsWithNotoc] = await Promise.all([
      this.resolvePilots(flights.map((flight) => flight.captainId)),
      this.resolveFlightsWithNotoc(flights.map((flight) => flight.id)),
    ]);

    return {
      flights: flights.map(
        ({ captainId, actualFuelBurned, ...flight }): GetFlightResponse => ({
          ...flight,
          status: flight.status as FlightStatus,
          actualFuelBurned:
            actualFuelBurned === null ? null : actualFuelBurned.toNumber(),
          airports: flight.airports.map(
            (airportOnFlight): AirportWithType => ({
              ...airportOnFlight.airport,
              location: airportOnFlight.airport
                .location as unknown as Coordinates,
              country: toCountryRef(airportOnFlight.airport.country),
              continent: airportOnFlight.airport.continent as Continent,
              dataQuality: airportOnFlight.airport.dataQuality as DataQuality,
              shape: airportOnFlight.airport.shape as unknown as
                | Coordinates[]
                | null,
              type: airportOnFlight.airportType as AirportType,
            }),
          ),
          source: flight.source as FlightSource,
          tracking: flight.tracking as FlightTracking,
          serviceType: flight.serviceType as FlightServiceType,
          pilot: captainId ? (pilotsById.get(captainId) ?? null) : null,
          hasNotoc: flightsWithNotoc.has(flight.id),
        }),
      ),
      totalCount,
    };
  }

  private async resolveFlightsWithNotoc(
    flightIds: string[],
  ): Promise<Set<string>> {
    const notocQuery = new FlightsWithNotocQuery(flightIds);

    return this.queryBus.execute(notocQuery);
  }

  /**
   * Resolves each distinct captain once through the cached single-pilot query.
   * Repeated lookups are cheap cache reads, so no batching is needed.
   */
  private async resolvePilots(
    captainIds: (string | null)[],
  ): Promise<Map<string, FlightPilotDto>> {
    const distinctIds = [
      ...new Set(captainIds.filter((id): id is string => id !== null)),
    ];

    const pilots = await Promise.all(
      distinctIds.map(
        (id): Promise<FlightPilotDto | null> =>
          this.queryBus.execute(new GetPilotQuery(id)),
      ),
    );

    const pilotsById = new Map<string, FlightPilotDto>();
    pilots.forEach((pilot) => {
      if (pilot) {
        pilotsById.set(pilot.id, pilot);
      }
    });

    return pilotsById;
  }
}
