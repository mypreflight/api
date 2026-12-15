import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JwtUser } from '../../../auth/infra/http/request/jwt-user.dto';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { FlightPlanRevisionWasRejectedEvent } from '../../../../core/domain/events/dto/flight.events';
import { FlightEventScope } from '../../model/event.model';
import {
  FlightChangeSource,
  FlightPlanRevisionStatus,
} from '../../model/flight-plan-revision.model';
import { FlightDoesNotExistError } from '../../model/error/flight.error';
import { FlightPlanRevisionNotPendingError } from '../../model/error/flight-plan-revision.error';
import { assertCanReviewFlightPlan } from '../../model/policy/flight-plan-revision.policy';
import { scopeForActor } from '../../model/mapper/flight-actor.mapper';
import { FlightPlanRevisionsRepository } from '../../infra/database/repository/flight-plan-revisions.repository';

export class RejectFlightPlanRevisionCommand {
  constructor(
    public readonly flightId: string,
    public readonly revisionId: string,
    public readonly reviewer: JwtUser,
  ) {}
}

@CommandHandler(RejectFlightPlanRevisionCommand)
export class RejectFlightPlanRevisionHandler implements ICommandHandler<RejectFlightPlanRevisionCommand> {
  constructor(
    private readonly revisions: FlightPlanRevisionsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: RejectFlightPlanRevisionCommand): Promise<void> {
    const { flightId, revisionId, reviewer } = command;
    const context = await this.revisions.findContext(flightId);

    if (context === null) {
      throw new FlightDoesNotExistError();
    }

    const reviewerScope = scopeForActor(reviewer);
    assertCanReviewFlightPlan({
      isOperations: reviewerScope === FlightEventScope.Operations,
      isCaptain: context.captainId === reviewer.sub,
    });

    const pending = await this.revisions.findPending(flightId);
    const claimed =
      pending?.id === revisionId &&
      (await this.revisions.claim(flightId, revisionId, {
        status: FlightPlanRevisionStatus.Rejected,
        deciderId: reviewer.sub,
        scope: reviewerScope,
      }));

    if (!claimed) {
      throw new FlightPlanRevisionNotPendingError();
    }

    await this.revisions.forgetPlan(revisionId);
    await this.domainEvents.emitAsync(
      new FlightPlanRevisionWasRejectedEvent({
        flightId,
        scope: reviewerScope,
        actorId: reviewer.sub,
        payload: {
          source: FlightChangeSource.Simbrief,
          release: pending.release,
          revisionId,
        },
      }),
    );
  }
}
