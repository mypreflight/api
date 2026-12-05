import { TransponderStatusReportableByCaptainOnlyError } from '../error/flight.error';

export function assertCanReportTransponderStatus(isCaptain: boolean): void {
  if (!isCaptain) {
    throw new TransponderStatusReportableByCaptainOnlyError();
  }
}
