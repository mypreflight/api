import { FlightStatus } from '../../../flights/model/flight.model';
import { AircraftState } from '../aircraft.model';
import { aircraftStateFrom } from './aircraft-state.calculation';

describe('aircraftStateFrom', () => {
  it('is idle without flights', () => {
    expect(aircraftStateFrom([])).toBe(AircraftState.Idle);
  });

  it('is idle when every flight has come on block, closed or been cancelled', () => {
    expect(
      aircraftStateFrom([
        FlightStatus.OnBlock,
        FlightStatus.Closed,
        FlightStatus.Cancelled,
      ]),
    ).toBe(AircraftState.Idle);
  });

  it('stays planned while another flight is planned', () => {
    expect(aircraftStateFrom([FlightStatus.Closed, FlightStatus.Ready])).toBe(
      AircraftState.Planned,
    );
  });

  it('puts a flight under way before one that is only planned', () => {
    expect(
      aircraftStateFrom([FlightStatus.Created, FlightStatus.BoardingStarted]),
    ).toBe(AircraftState.CheckedIn);
    expect(
      aircraftStateFrom([
        FlightStatus.Created,
        FlightStatus.CheckedIn,
        FlightStatus.InCruise,
      ]),
    ).toBe(AircraftState.Cruise);
  });
});
