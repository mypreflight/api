import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RunAirportOsmUpdateCommand } from '../../application/command/osm/run-airport-osm-update.command';
import { getErrorMessage } from '../../../../core/utils/error-message';
import {
  EVERY_MINUTE_SECONDS,
  ScheduledJobs,
} from '../../../../core/scheduling/scheduled-jobs.service';

/**
 * Imports OpenStreetMap's data into the airports that await it, one airport a
 * minute. An attempt can outlast the minute, so each one holds its airport
 * rather than relying on the tick.
 */
@Injectable()
export class OsmUpdateService {
  private readonly logger = new Logger(OsmUpdateService.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly scheduledJobs: ScheduledJobs,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async importAwaitedAirport(): Promise<void> {
    try {
      await this.scheduledJobs.runExclusively(
        'airport-osm-update',
        EVERY_MINUTE_SECONDS,
        () => this.commandBus.execute(new RunAirportOsmUpdateCommand(null)),
      );
    } catch (error) {
      this.logger.error(
        `Scheduled OpenStreetMap import failed: ${getErrorMessage(error)}`,
      );
    }
  }
}
