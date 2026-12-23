import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { AirportDataChange } from '../../../model/airport-data-change.model';

export class ListDataChangesQuery extends Query<AirportDataChange[]> {
  constructor(public readonly airportId: string) {
    super();
  }
}

@QueryHandler(ListDataChangesQuery)
export class ListDataChangesHandler implements IQueryHandler<ListDataChangesQuery> {
  constructor(
    private readonly airports: AirportsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(query: ListDataChangesQuery): Promise<AirportDataChange[]> {
    const { airportId } = query;

    await this.airports.findById(airportId);

    return this.dataChanges.findLatest(airportId);
  }
}
