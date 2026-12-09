import { Injectable, Logger } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ListAbandonedFlightsQuery } from '../../../flights/application/query/list-abandoned-flights.query';
import { CancelAbandonedFlightCommand } from '../../../flights/application/command/cancellation/cancel-abandoned-flight.command';
import { CloseAbandonedFlightCommand } from '../../../flights/application/command/close-abandoned-flight.command';
import { CloseFlightNotOnBlockCommand } from '../../../flights/application/command/close-flight-not-on-block.command';
import { FlightCancellationReason } from '../../../flights/model/flight-cancellation.model';
import { AbandonedFlights } from '../../../flights/model/abandoned-flight.model';
import { abandonedFlightCutoff } from '../../model/calculation/abandoned-flight.calculation';
import {
  EVERY_5_MINUTES_SECONDS,
  ScheduledJobs,
} from '../../../../core/scheduling/scheduled-jobs.service';

@Injectable()
export class AbandonedFlightsService {
  private readonly logger = new Logger(AbandonedFlightsService.name);

  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly scheduledJobs: ScheduledJobs,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async settleAbandonedFlights(): Promise<void> {
    await this.scheduledJobs.runExclusively(
      'abandoned-flights',
      EVERY_5_MINUTES_SECONDS,
      () => this.settle(new Date()),
    );
  }

  async settle(now: Date): Promise<void> {
    const query = new ListAbandonedFlightsQuery(abandonedFlightCutoff(now));
    const flights: AbandonedFlights = await this.queryBus.execute(query);

    for (const flightId of flights.notBoarded) {
      await this.run(
        new CancelAbandonedFlightCommand(
          flightId,
          FlightCancellationReason.NotBoardedWithin24Hours,
        ),
        `Cancelled flight ${flightId}, checked in but not boarded for 24 hours.`,
      );
    }

    for (const flightId of flights.unfinished) {
      await this.run(
        new CancelAbandonedFlightCommand(
          flightId,
          FlightCancellationReason.LeftUnfinished,
        ),
        `Cancelled flight ${flightId}, left unfinished for 24 hours.`,
      );
    }

    for (const flightId of flights.notOnBlock) {
      await this.run(
        new CloseFlightNotOnBlockCommand(flightId),
        `Closed flight ${flightId}, taxiing in with nothing done for 24 hours.`,
      );
    }

    for (const flightId of flights.unclosed) {
      await this.run(
        new CloseAbandonedFlightCommand(flightId),
        `Closed flight ${flightId}, on block for 24 hours.`,
      );
    }
  }

  private async run(
    command:
      | CancelAbandonedFlightCommand
      | CloseFlightNotOnBlockCommand
      | CloseAbandonedFlightCommand,
    done: string,
  ): Promise<void> {
    try {
      await this.commandBus.execute(command);
      this.logger.log(done);
    } catch (error) {
      this.logger.warn(
        `Could not settle abandoned flight ${command.flightId}: ${error}`,
      );
    }
  }
}
