import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AirportsRepository } from '../../infra/database/airports.repository';
import { AirportMarker } from '../../model/airport-marker.model';
import { toAirportMarkers } from '../../model/mapper/airport-marker.mapper';

export class ListAirportMarkersQuery extends Query<AirportMarker[]> {}

@QueryHandler(ListAirportMarkersQuery)
export class ListAirportMarkersHandler implements IQueryHandler<ListAirportMarkersQuery> {
  constructor(private readonly repository: AirportsRepository) {}

  async execute(): Promise<AirportMarker[]> {
    return toAirportMarkers(await this.repository.findMarkers());
  }
}
