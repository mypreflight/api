import { Query, QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../infra/database/repository/users.repository';
import { SimbriefSettings } from '../../model/simbrief-settings.model';

export class GetUserSimbriefSettingsQuery extends Query<SimbriefSettings> {
  constructor(public readonly userId: string) {
    super();
  }
}

@QueryHandler(GetUserSimbriefSettingsQuery)
export class GetUserSimbriefSettingsHandler implements IQueryHandler<GetUserSimbriefSettingsQuery> {
  constructor(private readonly repository: UsersRepository) {}

  async execute(
    query: GetUserSimbriefSettingsQuery,
  ): Promise<SimbriefSettings> {
    return this.repository.getSimbriefSettings(query.userId);
  }
}
