import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { CancellationRepository } from '../../../infra/database/repository/cancellation.repository';
import { JwtUser } from '../../../../auth/infra/http/request/jwt-user.dto';
import { UserRole } from '../../../../users/model/user-role.model';
import { FlightCancellation } from '../../../model/flight-cancellation.model';
import { FlightCancellationNotFoundError } from '../../../model/error/cancellation.error';
import { assertMaySeeCancellation } from '../../../model/policy/cancellation.policy';

export class GetFlightCancellationQuery {
  constructor(
    public readonly flightId: string,
    public readonly viewer: JwtUser,
  ) {}
}

@QueryHandler(GetFlightCancellationQuery)
export class GetFlightCancellationHandler implements IQueryHandler<GetFlightCancellationQuery> {
  constructor(private readonly repository: CancellationRepository) {}

  async execute(
    query: GetFlightCancellationQuery,
  ): Promise<FlightCancellation> {
    const { flightId, viewer } = query;
    const stored = await this.repository.findForFlight(flightId);

    if (!stored) {
      throw new FlightCancellationNotFoundError();
    }

    const { captainId, ...cancellation } = stored;
    const isStaff = [UserRole.Operations, UserRole.Admin]
      .map((role) => role.toLowerCase())
      .includes(viewer.role);
    assertMaySeeCancellation(captainId === viewer.sub, isStaff);

    return cancellation;
  }
}
