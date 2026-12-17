import {
  Command,
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { SimbriefClient } from '../../../../core/provider/simbrief/client/simbrief.client';
import { getErrorMessage } from '../../../../core/utils/error-message';
import { GetUserSimbriefIdQuery } from '../../../users/application/query/get-user-simbrief-id.query';
import { FlightPlanRevisionsRepository } from '../../infra/database/repository/flight-plan-revisions.repository';
import { WATCHED_FOR_FLIGHT_PLAN_UPDATES } from '../../model/policy/flight-plan-revision.policy';
import { RecordFlightPlanRevisionCommand } from './record-flight-plan-revision.command';

export class WatchFlightPlansCommand extends Command<void> {}

@CommandHandler(WatchFlightPlansCommand)
export class WatchFlightPlansHandler implements ICommandHandler<WatchFlightPlansCommand> {
  private readonly logger = new Logger(WatchFlightPlansHandler.name);

  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly simbriefClient: SimbriefClient,
    private readonly revisions: FlightPlanRevisionsRepository,
  ) {}

  async execute(): Promise<void> {
    const watched = await this.revisions.listWatchedFlights(
      WATCHED_FOR_FLIGHT_PLAN_UPDATES,
    );
    const flightsByImporter = new Map<string, string[]>();

    for (const { flightId, createdById } of watched) {
      flightsByImporter.set(createdById, [
        ...(flightsByImporter.get(createdById) ?? []),
        flightId,
      ]);
    }

    for (const [importerId, flightIds] of flightsByImporter) {
      await this.watchAccount(importerId, flightIds);
    }
  }

  private async watchAccount(
    importerId: string,
    flightIds: string[],
  ): Promise<void> {
    try {
      const simbriefId = await this.queryBus.execute(
        new GetUserSimbriefIdQuery(importerId),
      );

      if (simbriefId === null) {
        return;
      }

      const plan =
        await this.simbriefClient.getOperationalFlightPlan(simbriefId);

      for (const flightId of flightIds) {
        await this.commandBus
          .execute(new RecordFlightPlanRevisionCommand(flightId, plan))
          .catch((error: unknown) =>
            this.logger.warn(
              `Could not compare flight ${flightId} with the latest SimBrief plan: ${getErrorMessage(error)}`,
            ),
          );
      }
    } catch (error) {
      this.logger.warn(
        `Could not fetch the latest SimBrief plan of user ${importerId}: ${getErrorMessage(error)}`,
      );
    }
  }
}
