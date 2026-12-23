import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AirportGroundCorrectionsRepository } from '../../../infra/database/airport-ground-corrections.repository';
import { AirportGroundDetailsRepository } from '../../../infra/database/airport-ground-details.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { GroundDetailNotFoundError } from '../../../model/error/ground-detail.error';
import { CorrectableGroundDetail } from '../../../model/ground-correction.model';
import { toGroundCorrection } from '../../../model/mapper/ground-correction.mapper';

export class GetGroundDetailQuery extends Query<CorrectableGroundDetail> {
  constructor(public readonly airportId: string) {
    super();
  }
}

@QueryHandler(GetGroundDetailQuery)
export class GetGroundDetailHandler implements IQueryHandler<GetGroundDetailQuery> {
  constructor(
    private readonly airports: AirportsRepository,
    private readonly groundDetails: AirportGroundDetailsRepository,
    private readonly corrections: AirportGroundCorrectionsRepository,
  ) {}

  async execute(query: GetGroundDetailQuery): Promise<CorrectableGroundDetail> {
    const { airportId } = query;

    await this.airports.findById(airportId);

    const [stored, corrections] = await Promise.all([
      this.groundDetails.findById(airportId),
      this.corrections.findAll(airportId),
    ]);

    if (stored === null) {
      throw new GroundDetailNotFoundError();
    }

    return {
      pulledAt: stored.pulledAt,
      imported: stored.detail,
      corrections: corrections.map((correction) =>
        toGroundCorrection(correction, stored.detail),
      ),
    };
  }
}
