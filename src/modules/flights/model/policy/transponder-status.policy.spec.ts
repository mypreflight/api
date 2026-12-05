import { assertCanReportTransponderStatus } from './transponder-status.policy';
import { TransponderStatusReportableByCaptainOnlyError } from '../error/flight.error';

describe('transponder status policy', () => {
  it('takes the status from the captain only', () => {
    expect(() => assertCanReportTransponderStatus(true)).not.toThrow();
    expect(() => assertCanReportTransponderStatus(false)).toThrow(
      TransponderStatusReportableByCaptainOnlyError,
    );
  });
});
