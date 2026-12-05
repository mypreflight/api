import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AcceptDelayReportCommand } from '../../../flights/application/command/delay/accept-delay-report.command';
import { ListDelayRequestsQuery } from '../../../flights/application/query/delay/list-delay-requests.query';
import { GetDelayRequestResponse } from '../../../flights/infra/http/request/delay.dto';
import { DelayReportStatus } from '../../../flights/model/delay-report.model';
import { DelayRequestStatus } from '../../../flights/model/delay-request.model';
import { AUTO_APPROVAL_MAX_AGE_MINUTES } from '../../model/delay-auto-approval.model';
import { autoApprovalDeadlineMinutes } from '../../model/calculation/delay-auto-approval.calculation';
import {
  EVERY_5_MINUTES_SECONDS,
  ScheduledJobs,
} from '../../../../core/scheduling/scheduled-jobs.service';
import { elapsedMinutes } from '../../../../core/utils/date';

@Injectable()
export class DelayAutoApprovalService {
  private readonly logger = new Logger(DelayAutoApprovalService.name);
  private readonly operatorId: string;

  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly scheduledJobs: ScheduledJobs,
    config: ConfigService,
  ) {
    this.operatorId = config.get<string>('AUTO_APPROVE_OPERATOR_ID') as string;
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async autoApproveStaleDelays(): Promise<void> {
    await this.scheduledJobs.runExclusively(
      'delay-auto-approval',
      EVERY_5_MINUTES_SECONDS,
      () => this.approveStaleDelays(),
    );
  }

  private async approveStaleDelays(): Promise<void> {
    const query = new ListDelayRequestsQuery(DelayRequestStatus.Pending);
    const requests: GetDelayRequestResponse[] =
      await this.queryBus.execute(query);

    for (const request of requests) {
      const ageMinutes = elapsedMinutes(
        new Date(request.createdAt),
        new Date(),
      );

      if (
        ageMinutes < autoApprovalDeadlineMinutes(request.id) ||
        ageMinutes > AUTO_APPROVAL_MAX_AGE_MINUTES
      ) {
        continue;
      }

      const pending = request.reports.filter(
        (report) => report.status === DelayReportStatus.pending,
      );
      if (pending.length === 0) {
        continue;
      }

      for (const report of pending) {
        const command = new AcceptDelayReportCommand(
          request.flightId,
          report.id,
          this.operatorId,
        );
        await this.commandBus.execute(command);
      }

      this.logger.log(
        `Auto-approved ${pending.length} pending delay report(s) for flight ${request.flightId}.`,
      );
    }
  }
}
