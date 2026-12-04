import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../../users/infra/database/repository/users.repository';
import { GetUserDto } from '../../../users/infra/http/request/get-user.dto';
import { InvalidCredentialsError } from '../../model/error/auth.error';

export class VerifyCredentialsQuery {
  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {}
}

@QueryHandler(VerifyCredentialsQuery)
export class VerifyCredentialsHandler implements IQueryHandler<VerifyCredentialsQuery> {
  constructor(private readonly users: UsersRepository) {}

  async execute(query: VerifyCredentialsQuery): Promise<GetUserDto> {
    const user = await this.users.findByCredentials(
      query.email,
      query.password,
    );

    if (user === null) {
      throw new InvalidCredentialsError();
    }

    return user;
  }
}
