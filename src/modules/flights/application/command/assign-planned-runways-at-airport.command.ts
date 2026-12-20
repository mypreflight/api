import { Logger } from '@nestjs/common';
import { CommandBus, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { getErrorMessage } from '../../../../core/utils/error-message';
import { FlightPlanRevisionsRepository } from '../../infra/database/repository/flight-plan-revisions.repository';
import { TAKES_PLANNED_RUNWAYS } from '../../model/policy/flight.policy';
import { AssignPlannedRunwaysCommand } from './assign-planned-runways.command';

/**
 * Gives every flight that departs from or arrives at the airport without a
 * runway there the runway its plan names, now that the airport has runways.
 */
export class AssignPlannedRunwaysAtAirportCommand {
  constructor(public readonly airportId: string) {}
}

@CommandHandler(AssignPlannedRunwaysAtAirportCommand)
export class AssignPlannedRunwaysAtAirportHandler implements ICommandHandler<AssignPlannedRunwaysAtAirportCommand> {
  private readonly logger = new Logger(
    AssignPlannedRunwaysAtAirportHandler.name,
  );

  constructor(
    private readonly planRevisions: FlightPlanRevisionsRepository,
    private readonly commandBus: CommandBus,
  ) {}

  async execute(command: AssignPlannedRunwaysAtAirportCommand): Promise<void> {
    const flights = await this.planRevisions.listAwaitingPlannedRunways(
      command.airportId,
      TAKES_PLANNED_RUNWAYS,
    );

    for (const { flightId, departure, arrival } of flights) {
      if (departure === null && arrival === null) {
        continue;
      }

      try {
        await this.commandBus.execute(
          new AssignPlannedRunwaysCommand(flightId, departure, arrival),
        );
      } catch (error) {
        this.logger.warn(
          `Could not assign the planned runways of flight ${flightId}: ${getErrorMessage(error)}`,
        );
      }
    }
  }
}
