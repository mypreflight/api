import { FlightStatus } from '../flight.model';
import {
  assertCanReportDiversion,
  assertCanUpdateDiversion,
} from './diversion.policy';
import {
  ActiveDiversionAlreadyExistsError,
  InvalidStatusToReportDiversionError,
} from '../error/diversion.error';

describe('diversion policy', () => {
  it.each(Object.values(FlightStatus))(
    'diverts only from taxi-out until taxi-in, here %s',
    (status) => {
      const open = [FlightStatus.TaxiingOut, FlightStatus.InCruise];
      const report = () => assertCanReportDiversion(status, false);
      const update = () => assertCanUpdateDiversion(status);

      if (open.includes(status)) {
        expect(report).not.toThrow();
        expect(update).not.toThrow();
      } else {
        expect(report).toThrow(InvalidStatusToReportDiversionError);
        expect(update).toThrow(InvalidStatusToReportDiversionError);
      }
    },
  );

  it('reports one active diversion at a time, checked before the status', () => {
    expect(() => assertCanReportDiversion(FlightStatus.Closed, true)).toThrow(
      ActiveDiversionAlreadyExistsError,
    );
  });
});
