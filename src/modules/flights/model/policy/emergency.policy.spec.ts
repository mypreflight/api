import { FlightStatus } from '../flight.model';
import {
  assertCanChangeEmergency,
  assertCanDeclareEmergency,
} from './emergency.policy';
import {
  ActiveEmergencyAlreadyExistsError,
  EmergencyAlreadyResolvedError,
  InvalidStatusToDeclareEmergencyError,
} from '../error/emergency.error';

describe('emergency policy', () => {
  it.each(Object.values(FlightStatus))(
    'declares an emergency only from taxi-out until on-block, here %s',
    (status) => {
      const open = [
        FlightStatus.TaxiingOut,
        FlightStatus.InCruise,
        FlightStatus.TaxiingIn,
      ];
      const check = () => assertCanDeclareEmergency(status, false);

      if (open.includes(status)) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(InvalidStatusToDeclareEmergencyError);
      }
    },
  );

  it('declares one unresolved emergency at a time, checked after the status', () => {
    expect(() =>
      assertCanDeclareEmergency(FlightStatus.InCruise, true),
    ).toThrow(ActiveEmergencyAlreadyExistsError);
    expect(() => assertCanDeclareEmergency(FlightStatus.Closed, true)).toThrow(
      InvalidStatusToDeclareEmergencyError,
    );
  });

  it('changes an emergency only until it is resolved', () => {
    expect(() => assertCanChangeEmergency(null)).not.toThrow();
    expect(() => assertCanChangeEmergency(new Date())).toThrow(
      EmergencyAlreadyResolvedError,
    );
  });
});
