import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { Cron, CronExpression } from '@nestjs/schedule';
import { getErrorMessage } from '../../../../core/utils/error-message';
import { RefreshNotamsCommand } from '../../application/command/notam/refresh-notams.command';

/** The command takes the FAA's lease itself, and only when a read is due. */
@Injectable()
export class NotamRefreshService {
  private readonly logger = new Logger(NotamRefreshService.name);

  constructor(private readonly commandBus: CommandBus) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async readNext(): Promise<void> {
    try {
      await this.commandBus.execute(new RefreshNotamsCommand());
    } catch (error) {
      this.logger.error(
        `Scheduled NOTAM refresh failed: ${getErrorMessage(error)}`,
      );
    }
  }
}
