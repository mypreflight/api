import { IQueryHandler, Query, QueryBus, QueryHandler } from '@nestjs/cqrs';
import {
  FlightManifestContext,
  GetFlightManifestContextQuery,
} from '../../../flights/application/query/get-flight-manifest-context.query';
import { GetCabinSeatMapQuery } from '../../../cabin-layouts/application/query/get-cabin-seat-map.query';
import { CabinSeatMap } from '../../../cabin-layouts/model/cabin-seat-map.model';
import { CabinCapacity } from '../../../cabin-layouts/model/cabin-capacity.model';
import { cabinSizesOf } from '../../model/calculation/manifest-generation.calculation';
import { seatsOf } from '../../model/mapper/seat-map.mapper';

export class GetFlightSeatCapacityQuery extends Query<CabinCapacity | null> {
  constructor(public readonly flightId: string) {
    super();
  }
}

@QueryHandler(GetFlightSeatCapacityQuery)
export class GetFlightSeatCapacityHandler implements IQueryHandler<GetFlightSeatCapacityQuery> {
  constructor(private readonly queryBus: QueryBus) {}

  async execute(
    query: GetFlightSeatCapacityQuery,
  ): Promise<CabinCapacity | null> {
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

    return {
      totalSeats: seatMap.totalSeats,
      cabinSizes: cabinSizesOf(seatsOf(seatMap)),
    };
  }
}
