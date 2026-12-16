import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { FlightPlanRevisionWasFoundEvent } from '../../../../core/domain/events/dto/flight.events';
import { FlightEventScope } from '../../model/event.model';
import { FlightStatus } from '../../model/flight.model';
import {
  FlightChangeSource,
  FlightPlanCheckOutcome,
  FlightPlanCheckResponse,
  FlightPlanFacts,
  FlightPlanRevisionRecord,
  FlightPlanRevisionStatus,
  FlightPlanUpdateContext,
  FlightPlanUpdateScope,
  LatestSimbriefPlan,
} from '../../model/flight-plan-revision.model';
import { FlightDoesNotExistError } from '../../model/error/flight.error';
import { mapPlanFacts } from '../../model/mapper/simbrief-plan.mapper';
import { toFlightPlanRevisionResponse } from '../../model/mapper/flight-plan-revision.mapper';
import {
  compareFlightPlans,
  findPlanMismatch,
} from '../../model/calculation/flight-plan-revision.calculation';
import {
  assertCanUpdateFlightPlan,
  assertFlightPlanFollowed,
} from '../../model/policy/flight-plan-revision.policy';
import { FlightPlanRevisionsRepository } from '../../infra/database/repository/flight-plan-revisions.repository';
import { FlightPlanSnapshotWriter } from '../../infra/service/flight-plan-snapshot.writer';
import { FlightPlanLoadsheetProposer } from '../../infra/service/flight-plan-loadsheet.proposer';

export class RecordFlightPlanRevisionCommand extends Command<FlightPlanCheckResponse> {
  constructor(
    public readonly flightId: string,
    public readonly plan: OperationalFlightPlan,
  ) {
    super();
  }
}

const SETTLED_OUTCOMES: Partial<
  Record<FlightPlanRevisionStatus, FlightPlanCheckOutcome>
> = {
  [FlightPlanRevisionStatus.Imported]: FlightPlanCheckOutcome.UpToDate,
  [FlightPlanRevisionStatus.Accepted]: FlightPlanCheckOutcome.UpToDate,
  [FlightPlanRevisionStatus.Pending]: FlightPlanCheckOutcome.Pending,
  [FlightPlanRevisionStatus.Rejected]: FlightPlanCheckOutcome.Rejected,
};

function latestPlanOf(facts: FlightPlanFacts): LatestSimbriefPlan {
  return {
    release: facts.release,
    airline: facts.airline,
    flightNumber: facts.flightNumber,
    departure: facts.departure,
    destination: facts.destination,
    aircraftType: facts.aircraftType,
    registration: facts.registration,
    offBlockTime: facts.estimated.offBlockTime,
  };
}

@CommandHandler(RecordFlightPlanRevisionCommand)
export class RecordFlightPlanRevisionHandler implements ICommandHandler<RecordFlightPlanRevisionCommand> {
  constructor(
    private readonly revisions: FlightPlanRevisionsRepository,
    private readonly planSnapshots: FlightPlanSnapshotWriter,
    private readonly loadsheets: FlightPlanLoadsheetProposer,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(
    command: RecordFlightPlanRevisionCommand,
  ): Promise<FlightPlanCheckResponse> {
    const { flightId, plan } = command;
    const context = await this.revisions.findContext(flightId);

    if (context === null) {
      throw new FlightDoesNotExistError();
    }

    const scope = assertCanUpdateFlightPlan(context.status as FlightStatus);
    assertFlightPlanFollowed(context.baseline);
    const baseline = context.baseline;
    const facts = mapPlanFacts(plan);
    const answer = (
      outcome: FlightPlanCheckOutcome,
      revision: FlightPlanRevisionRecord | null,
    ): FlightPlanCheckResponse => ({
      outcome,
      mismatch: null,
      latestPlan: latestPlanOf(facts),
      revision:
        revision === null ? null : toFlightPlanRevisionResponse(revision),
    });

    const mismatch = findPlanMismatch(
      {
        ...baseline.facts,
        scheduledOffBlockTime:
          context.scheduledOffBlockTime ??
          new Date(baseline.facts.estimated.offBlockTime),
      },
      facts,
    );

    if (mismatch !== null) {
      return {
        ...answer(FlightPlanCheckOutcome.Mismatch, null),
        mismatch,
      };
    }

    const known = await this.revisions.findByRequestId(
      flightId,
      facts.requestId,
    );
    const settled = known === null ? undefined : SETTLED_OUTCOMES[known.status];

    if (known !== null && settled !== undefined) {
      return answer(settled, known);
    }

    if (
      !(await this.changesAnything(context, scope, baseline.facts, facts, plan))
    ) {
      await this.revisions.supersedePending(flightId);

      return answer(FlightPlanCheckOutcome.UpToDate, null);
    }

    const offered = await this.revisions.recordPending(
      flightId,
      facts,
      plan,
      await this.planSnapshots.findRouteMapData(plan),
    );

    await this.domainEvents.emitAsync(
      new FlightPlanRevisionWasFoundEvent({
        flightId,
        scope: FlightEventScope.System,
        actorId: null,
        payload: {
          source: FlightChangeSource.Simbrief,
          release: offered.release,
          revisionId: offered.id,
        },
      }),
    );

    return answer(FlightPlanCheckOutcome.NewRevision, offered);
  }

  private async changesAnything(
    context: FlightPlanUpdateContext,
    scope: FlightPlanUpdateScope,
    before: FlightPlanFacts,
    after: FlightPlanFacts,
    plan: OperationalFlightPlan,
  ): Promise<boolean> {
    const planChanges = Object.values(compareFlightPlans(before, after));

    if (planChanges.some((change) => change !== null)) {
      return true;
    }

    if (scope !== FlightPlanUpdateScope.Full) {
      return false;
    }

    const proposal = await this.loadsheets.propose(
      context.flightId,
      context.captainId,
      plan,
    );

    return this.loadsheets.changes(proposal);
  }
}
