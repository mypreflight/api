import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  EVERY_5_MINUTES_SECONDS,
  ScheduledJobs,
} from '../../../../core/scheduling/scheduled-jobs.service';
import { getErrorMessage } from '../../../../core/utils/error-message';
import { RefreshNotamsCommand } from '../../application/command/notam/refresh-notams.command';

@Injectable()
export class NotamRefreshService {
  private readonly logger = new Logger(NotamRefreshService.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly scheduledJobs: ScheduledJobs,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async readNext(): Promise<void> {
    try {
      await this.scheduledJobs.runExclusively(
        'notam-refresh',
        EVERY_5_MINUTES_SECONDS,
        () => this.commandBus.execute(new RefreshNotamsCommand()),
      );
    } catch (error) {
      this.logger.error(
        `Scheduled NOTAM refresh failed: ${getErrorMessage(error)}`,
      );
    }
  }
}
