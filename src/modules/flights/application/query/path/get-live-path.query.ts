import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import { LivePositionsService } from '../../../infra/service/live-positions.service';
import { FlightPathElement } from '../../../model/flight.model';
import { FlightDoesNotExistError } from '../../../model/error/flight.error';
import { isLiveTracked } from '../../../model/policy/live-position.policy';
import { trimCallsign } from '../../../model/mapper/callsign.mapper';
import { deduplicatePositionReports } from '../../../../../core/provider/adsb/type/adsb.types';

export class GetLivePathQuery extends Query<FlightPathElement[]> {
  constructor(public readonly flightId: string) {
    super();
  }
}

@QueryHandler(GetLivePathQuery)
export class GetLivePathHandler implements IQueryHandler<GetLivePathQuery> {
  constructor(
    private readonly repository: FlightsRepository,
    private readonly livePositions: LivePositionsService,
  ) {}

  async execute(query: GetLivePathQuery): Promise<FlightPathElement[]> {
    const flight = await this.repository.findCallsignAndStatus(query.flightId);

    if (flight === null) {
      throw new FlightDoesNotExistError();
    }

    if (!isLiveTracked(flight.status)) {
      return [];
    }

    const track = await this.livePositions.trackOf(
      trimCallsign(flight.callsign),
    );

    return deduplicatePositionReports(track);
  }
}
