import { IQueryHandler, Query, QueryBus, QueryHandler } from '@nestjs/cqrs';
import {
  FlightManifestContext,
  GetFlightManifestContextQuery,
} from '../../../flights/application/query/get-flight-manifest-context.query';
import { GetCabinSeatMapQuery } from '../../../cabin-layouts/application/query/get-cabin-seat-map.query';
import { CabinSeatMap } from '../../../cabin-layouts/model/cabin-seat-map.model';
import {
  cabinSizesOf,
  targetPerCabin,
} from '../../model/calculation/manifest-generation.calculation';
import { seatsOf } from '../../model/mapper/seat-map.mapper';

export class GetSeatingSplitQuery extends Query<Record<string, number> | null> {
  constructor(
    public readonly flightId: string,
    public readonly passengers: number,
  ) {
    super();
  }
}

@QueryHandler(GetSeatingSplitQuery)
export class GetSeatingSplitHandler implements IQueryHandler<GetSeatingSplitQuery> {
  constructor(private readonly queryBus: QueryBus) {}

  async execute(
    query: GetSeatingSplitQuery,
  ): Promise<Record<string, number> | null> {
    const contextQuery = new GetFlightManifestContextQuery(query.flightId);
    const flight: FlightManifestContext =
      await this.queryBus.execute(contextQuery);

    if (!flight.cabinLayout || flight.cabinLayoutRevision === null) {
      return null;
    }

    const seatMapQuery = new GetCabinSeatMapQuery(
      flight.cabinLayout,
      flight.cabinLayoutRevision,
    );
    const seatMap: CabinSeatMap = await this.queryBus.execute(seatMapQuery);

    return targetPerCabin(
      cabinSizesOf(seatsOf(seatMap)),
      query.passengers,
      null,
    );
  }
}
