import {
  Command,
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import { JwtUser } from '../../../auth/infra/http/request/jwt-user.dto';
import { SimbriefClient } from '../../../../core/provider/simbrief/client/simbrief.client';
import { GetUserSimbriefIdQuery } from '../../../users/application/query/get-user-simbrief-id.query';
import { FlightPlanRevisionsRepository } from '../../infra/database/repository/flight-plan-revisions.repository';
import { FlightPlanCheckResponse } from '../../model/flight-plan-revision.model';
import { FlightStatus } from '../../model/flight.model';
import { FlightDoesNotExistError } from '../../model/error/flight.error';
import { ImporterSimbriefAccountNotConnectedError } from '../../model/error/flight-plan-revision.error';
import {
  assertCanReviewFlightPlan,
  assertCanUpdateFlightPlan,
  assertFlightPlanFollowed,
} from '../../model/policy/flight-plan-revision.policy';
import { scopeForActor } from '../../model/mapper/flight-actor.mapper';
import { FlightEventScope } from '../../model/event.model';
import { RecordFlightPlanRevisionCommand } from './record-flight-plan-revision.command';

export class CheckFlightPlanRevisionCommand extends Command<FlightPlanCheckResponse> {
  constructor(
    public readonly flightId: string,
    public readonly reviewer: JwtUser,
  ) {
    super();
  }
}

@CommandHandler(CheckFlightPlanRevisionCommand)
export class CheckFlightPlanRevisionHandler implements ICommandHandler<CheckFlightPlanRevisionCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly simbriefClient: SimbriefClient,
    private readonly revisions: FlightPlanRevisionsRepository,
  ) {}

  async execute(
    command: CheckFlightPlanRevisionCommand,
  ): Promise<FlightPlanCheckResponse> {
    const { flightId, reviewer } = command;
    const context = await this.revisions.findContext(flightId);

    if (context === null) {
      throw new FlightDoesNotExistError();
    }

    assertCanReviewFlightPlan({
      isOperations: scopeForActor(reviewer) === FlightEventScope.Operations,
      isCaptain: context.captainId === reviewer.sub,
    });
    assertCanUpdateFlightPlan(context.status as FlightStatus);
    assertFlightPlanFollowed(context.baseline);

    const simbriefId =
      context.createdById === null
        ? null
        : await this.queryBus.execute(
            new GetUserSimbriefIdQuery(context.createdById),
          );

    if (simbriefId === null) {
      throw new ImporterSimbriefAccountNotConnectedError();
    }

    const plan = await this.simbriefClient.getOperationalFlightPlan(simbriefId);

    return this.commandBus.execute(
      new RecordFlightPlanRevisionCommand(flightId, plan),
    );
  }
}
