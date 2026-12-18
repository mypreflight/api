import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import { outlinePath } from '../../../model/calculation/path-outline.calculation';

// Every path written since outlines exist is outlined as it is written. This outlines the closed flights
// recorded before that, once, the first time their captain opens the history. One flight at a time, since a
// long-haul path is half a megabyte, and a flight that fails stays without an outline, to be tried on the next
// request, rather than failing the history.
export class OutlineClosedFlightPathsCommand {
  constructor(public readonly captainId: string) {}
}

@CommandHandler(OutlineClosedFlightPathsCommand)
export class OutlineClosedFlightPathsHandler implements ICommandHandler<OutlineClosedFlightPathsCommand> {
  private readonly logger = new Logger(OutlineClosedFlightPathsHandler.name);

  constructor(private readonly flightsRepository: FlightsRepository) {}

  async execute(command: OutlineClosedFlightPathsCommand): Promise<void> {
    const flightIds =
      await this.flightsRepository.findClosedIdsWithoutPathOutline(
        command.captainId,
      );

    for (const flightId of flightIds) {
      try {
        const path = await this.flightsRepository.getFlightPath(flightId);
        await this.flightsRepository.savePathOutline(
          flightId,
          outlinePath(path),
        );
      } catch (error) {
        this.logger.warn(
          `Could not outline the path of flight ${flightId}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }
}
