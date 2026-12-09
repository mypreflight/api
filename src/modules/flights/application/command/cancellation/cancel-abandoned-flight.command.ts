import { CommandBus, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import {
  FlightCancellationReason,
  SystemCancellationReason,
} from '../../../model/flight-cancellation.model';
import {
  assertStillNotBoarded,
  assertStillUnfinished,
} from '../../../model/policy/abandoned-flight.policy';
import { CancelFlightCommand } from './cancel-flight.command';

export class CancelAbandonedFlightCommand {
  constructor(
    public readonly flightId: string,
    public readonly reason: SystemCancellationReason,
  ) {}
}

@CommandHandler(CancelAbandonedFlightCommand)
export class CancelAbandonedFlightHandler implements ICommandHandler<CancelAbandonedFlightCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly commandBus: CommandBus,
  ) {}

  async execute(command: CancelAbandonedFlightCommand): Promise<void> {
    const { flightId, reason } = command;
    const flight = await this.flightsRepository.load(flightId);

    const notBoarded =
      reason === FlightCancellationReason.NotBoardedWithin24Hours;
    if (notBoarded) {
      assertStillNotBoarded(flight.status);
    } else {
      assertStillUnfinished(flight.status);
    }

    const cancel = new CancelFlightCommand(
      flightId,
      null,
      reason,
      null,
      notBoarded && flight.isPlannedByOperations,
    );
    await this.commandBus.execute(cancel);
  }
}
