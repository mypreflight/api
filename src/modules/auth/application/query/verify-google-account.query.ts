import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GoogleIdentityClient } from '../../../../core/provider/google/client/google-identity.client';
import { GoogleIdentity } from '../../../../core/provider/google/type/google-identity.types';

export class VerifyGoogleAccountQuery {
  constructor(public readonly idToken: string) {}
}

@QueryHandler(VerifyGoogleAccountQuery)
export class VerifyGoogleAccountHandler implements IQueryHandler<VerifyGoogleAccountQuery> {
  constructor(private readonly googleIdentityClient: GoogleIdentityClient) {}

  execute(query: VerifyGoogleAccountQuery): Promise<GoogleIdentity> {
    return this.googleIdentityClient.verifyIdToken(query.idToken);
  }
}
