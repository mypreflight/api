import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AirportGroundCorrectionsRepository } from '../../../infra/database/airport-ground-corrections.repository';
import { AirportGroundDetailsRepository } from '../../../infra/database/airport-ground-details.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { applyGroundCorrections } from '../../../model/calculation/ground-map.calculation';
import { GroundDetail } from '../../../model/ground-detail.model';

/** The ground detail as customers see it, null when none was imported. */
export class GetGroundMapQuery extends Query<GroundDetail | null> {
  constructor(public readonly airportId: string) {
    super();
  }
}

@QueryHandler(GetGroundMapQuery)
export class GetGroundMapHandler implements IQueryHandler<GetGroundMapQuery> {
  constructor(
    private readonly airports: AirportsRepository,
    private readonly groundDetails: AirportGroundDetailsRepository,
    private readonly corrections: AirportGroundCorrectionsRepository,
  ) {}

  async execute(query: GetGroundMapQuery): Promise<GroundDetail | null> {
    const { airportId } = query;

    const [, stored, corrections] = await Promise.all([
      this.airports.findById(airportId),
      this.groundDetails.findById(airportId),
      this.corrections.findAll(airportId),
    ]);

    return stored && applyGroundCorrections(stored.detail, corrections);
  }
}
