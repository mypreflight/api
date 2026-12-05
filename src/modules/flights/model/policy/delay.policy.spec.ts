import { DelayReportStatus } from '../delay-report.model';
import { assertCanChangeDelayReport } from './delay.policy';
import { DelayReportAlreadyAcceptedError } from '../error/delay.error';

describe('delay policy', () => {
  it.each([DelayReportStatus.pending, DelayReportStatus.rejected])(
    'changes a %s report',
    (status) => {
      expect(() => assertCanChangeDelayReport(status)).not.toThrow();
    },
  );

  it('treats an accepted report as final', () => {
    expect(() =>
      assertCanChangeDelayReport(DelayReportStatus.accepted),
    ).toThrow(DelayReportAlreadyAcceptedError);
  });
});
