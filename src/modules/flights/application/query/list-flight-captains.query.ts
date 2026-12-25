import { IQueryHandler, Query, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { GetPilotQuery } from '../../../users/application/query/get-pilot.query';
import { PilotDto } from '../../../users/infra/http/request/get-user.dto';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { FlightPhase } from '../../model/flight.model';

export class ListFlightCaptainsQuery extends Query<PilotDto[]> {
  constructor(public readonly phase?: FlightPhase) {
    super();
  }
}

@QueryHandler(ListFlightCaptainsQuery)
export class ListFlightCaptainsHandler implements IQueryHandler<ListFlightCaptainsQuery> {
  constructor(
    private readonly repository: FlightsRepository,
    private readonly queryBus: QueryBus,
  ) {}

  async execute(query: ListFlightCaptainsQuery): Promise<PilotDto[]> {
    const captainIds = await this.repository.findCaptainIds(query.phase);
    const pilots = await Promise.all(
      captainIds.map((id) => this.queryBus.execute(new GetPilotQuery(id))),
    );

    return pilots
      .filter((pilot) => pilot !== null)
      .map(({ id, name, pilotLicenseId }) => ({ id, name, pilotLicenseId }))
      .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  }
}
