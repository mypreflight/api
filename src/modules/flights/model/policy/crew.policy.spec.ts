import { FlightStatus } from '../flight.model';
import { assertCanModifyCrew } from './crew.policy';
import { InvalidStatusToModifyCrewError } from '../error/flight.error';

describe('crew policy', () => {
  it.each(Object.values(FlightStatus))(
    'changes the crew only until boarding finishes, here %s',
    (status) => {
      const open = [
        FlightStatus.Created,
        FlightStatus.Ready,
        FlightStatus.CheckedIn,
        FlightStatus.BoardingStarted,
      ];
      const check = () => assertCanModifyCrew(status);

      if (open.includes(status)) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(InvalidStatusToModifyCrewError);
      }
    },
  );
});
