import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { JwtUser } from '../../../auth/infra/http/request/jwt-user.dto';
import { FlightPlanRevisionsRepository } from '../../infra/database/repository/flight-plan-revisions.repository';
import { FlightPlanLoadsheetProposer } from '../../infra/service/flight-plan-loadsheet.proposer';
import {
  FlightPlanRevisionsResponse,
  FlightPlanUpdateContext,
  FlightPlanUpdateScope,
  PendingFlightPlanRevisionResponse,
} from '../../model/flight-plan-revision.model';
import { FlightStatus } from '../../model/flight.model';
import { FlightDoesNotExistError } from '../../model/error/flight.error';
import { flightPlanUpdateScope } from '../../model/policy/flight-plan-revision.policy';
import { compareFlightPlans } from '../../model/calculation/flight-plan-revision.calculation';
import { toFlightPlanRevisionResponse } from '../../model/mapper/flight-plan-revision.mapper';

export class GetFlightPlanRevisionsQuery extends Query<FlightPlanRevisionsResponse> {
  constructor(
    public readonly flightId: string,
    public readonly reviewer: JwtUser,
  ) {
    super();
  }
}

@QueryHandler(GetFlightPlanRevisionsQuery)
export class GetFlightPlanRevisionsHandler implements IQueryHandler<GetFlightPlanRevisionsQuery> {
  constructor(
    private readonly revisions: FlightPlanRevisionsRepository,
    private readonly loadsheets: FlightPlanLoadsheetProposer,
  ) {}

  async execute(
    query: GetFlightPlanRevisionsQuery,
  ): Promise<FlightPlanRevisionsResponse> {
    const { flightId, reviewer } = query;
    const context = await this.revisions.findContext(flightId);

    if (context === null) {
      throw new FlightDoesNotExistError();
    }

    const records = await this.revisions.list(flightId);

    return {
      pending: await this.describePending(context, reviewer),
      revisions: records.map(toFlightPlanRevisionResponse),
    };
  }

  private async describePending(
    context: FlightPlanUpdateContext,
    reviewer: JwtUser,
  ): Promise<PendingFlightPlanRevisionResponse | null> {
    const scope = flightPlanUpdateScope(context.status as FlightStatus);
    const pending = await this.revisions.findPending(context.flightId);

    if (scope === null || pending === null || context.baseline === null) {
      return null;
    }

    const proposal = await this.loadsheets.propose(
      context.flightId,
      context.captainId,
      pending.plan,
    );
    const appliesLoad = scope === FlightPlanUpdateScope.Full;
    const refusal = appliesLoad
      ? await this.loadsheets.refusalFor(
          reviewer.sub,
          context.captainId,
          proposal,
        )
      : null;

    return {
      ...toFlightPlanRevisionResponse(pending),
      basedOnRelease: context.baseline.release,
      scope,
      acceptRefusal: refusal?.message ?? null,
      changes: {
        ...compareFlightPlans(context.baseline.facts, pending.facts),
        loadsheet: this.loadsheets.describe(proposal, appliesLoad),
      },
    };
  }
}
