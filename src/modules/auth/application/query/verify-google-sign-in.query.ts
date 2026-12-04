import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../../users/infra/database/repository/users.repository';
import { GetUserDto } from '../../../users/infra/http/request/get-user.dto';
import { GoogleIdentityClient } from '../../../../core/provider/google/client/google-identity.client';
import { GoogleAccountNotLinkedError } from '../../model/error/google-auth.error';

export class VerifyGoogleSignInQuery {
  constructor(public readonly idToken: string) {}
}

@QueryHandler(VerifyGoogleSignInQuery)
export class VerifyGoogleSignInHandler implements IQueryHandler<VerifyGoogleSignInQuery> {
  constructor(
    private readonly users: UsersRepository,
    private readonly googleIdentityClient: GoogleIdentityClient,
  ) {}

  async execute(query: VerifyGoogleSignInQuery): Promise<GetUserDto> {
    const identity = await this.googleIdentityClient.verifyIdToken(
      query.idToken,
    );
    const user = await this.users.findByGoogleId(identity.googleId);

    if (user === null) {
      throw new GoogleAccountNotLinkedError();
    }

    return user;
  }
}
