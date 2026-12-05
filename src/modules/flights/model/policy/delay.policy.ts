import { DelayReportStatus } from '../delay-report.model';
import { DelayReportAlreadyAcceptedError } from '../error/delay.error';

export function assertCanChangeDelayReport(status: DelayReportStatus): void {
  if (status === DelayReportStatus.accepted) {
    throw new DelayReportAlreadyAcceptedError();
  }
}
