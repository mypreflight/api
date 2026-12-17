import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { Cron } from '@nestjs/schedule';
import { getErrorMessage } from '../../../../core/utils/error-message';
import {
  EVERY_2_MINUTES_SECONDS,
  ScheduledJobs,
} from '../../../../core/scheduling/scheduled-jobs.service';
import { WatchFlightPlansCommand } from '../../application/command/watch-flight-plans.command';

@Injectable()
export class FlightPlanWatchService {
  private readonly logger = new Logger(FlightPlanWatchService.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly scheduledJobs: ScheduledJobs,
  ) {}

  @Cron('0 */2 * * * *')
  async watchSimbriefPlans(): Promise<void> {
    try {
      await this.scheduledJobs.runExclusively(
        'flight-plan-watch',
        EVERY_2_MINUTES_SECONDS,
        () => this.commandBus.execute(new WatchFlightPlansCommand()),
      );
    } catch (error) {
      this.logger.error(
        `Scheduled SimBrief plan watch failed: ${getErrorMessage(error)}`,
      );
    }
  }
}
