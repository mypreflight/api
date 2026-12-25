import { IQueryHandler, Query, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { AirportType } from '../../../airports/model/airport.model';
import { GetPilotQuery } from '../../../users/application/query/get-pilot.query';
import { PilotDto } from '../../../users/infra/http/request/get-user.dto';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { FlightFilterOptions } from '../../infra/http/request/flight.dto';
import { FlightPhase } from '../../model/flight.model';

export class GetFlightFilterOptionsQuery extends Query<FlightFilterOptions> {
  constructor(public readonly phase?: FlightPhase) {
    super();
  }
}

@QueryHandler(GetFlightFilterOptionsQuery)
export class GetFlightFilterOptionsHandler implements IQueryHandler<GetFlightFilterOptionsQuery> {
  constructor(
    private readonly repository: FlightsRepository,
    private readonly queryBus: QueryBus,
  ) {}

  async execute({
    phase,
  }: GetFlightFilterOptionsQuery): Promise<FlightFilterOptions> {
    const [departureAirports, destinationAirports, captainIds] =
      await Promise.all([
        this.repository.findAirportsOfFlights(AirportType.Departure, phase),
        this.repository.findAirportsOfFlights(AirportType.Destination, phase),
        this.repository.findCaptainIds(phase),
      ]);

    return {
      departureAirports,
      destinationAirports,
      captains: await this.resolveCaptains(captainIds),
      hasFlightsWithoutCaptain: captainIds.includes(null),
    };
  }

  private async resolveCaptains(
    captainIds: (string | null)[],
  ): Promise<PilotDto[]> {
    const pilots = await Promise.all(
      captainIds
        .filter((id) => id !== null)
        .map((id) => this.queryBus.execute(new GetPilotQuery(id))),
    );

    return pilots
      .filter((pilot) => pilot !== null)
      .map(({ id, name, pilotLicenseId }) => ({ id, name, pilotLicenseId }))
      .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  }
}
