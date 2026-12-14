import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { AircraftRepository } from '../../infra/database/repository/aircraft.repository';

export class FindAircraftIdByRegistrationQuery extends Query<string | null> {
  constructor(public readonly registration: string) {
    super();
  }
}

@QueryHandler(FindAircraftIdByRegistrationQuery)
export class FindAircraftIdByRegistrationHandler implements IQueryHandler<FindAircraftIdByRegistrationQuery> {
  constructor(private readonly aircraftRepository: AircraftRepository) {}

  async execute(
    query: FindAircraftIdByRegistrationQuery,
  ): Promise<string | null> {
    const aircraft = await this.aircraftRepository.findOneBy({
      registration: query.registration,
    });

    return aircraft?.id ?? null;
  }
}
