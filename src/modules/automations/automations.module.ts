import { Module } from '@nestjs/common';
import { DelayAutoApprovalService } from './infra/service/delay-auto-approval.service';
import { AbandonedFlightsService } from './infra/service/abandoned-flights.service';
import { ScheduledJobsModule } from '../../core/scheduling/scheduled-jobs.module';

@Module({
  imports: [ScheduledJobsModule],
  providers: [DelayAutoApprovalService, AbandonedFlightsService],
})
export class AutomationsModule {}
