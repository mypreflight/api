import { FlightStatus } from '../../../flights/model/flight.model';
import { AircraftState } from '../aircraft.model';

const STATE_DURING_FLIGHT: Record<FlightStatus, AircraftState> = {
  [FlightStatus.Created]: AircraftState.Planned,
  [FlightStatus.Ready]: AircraftState.Planned,
  [FlightStatus.CheckedIn]: AircraftState.CheckedIn,
  [FlightStatus.BoardingStarted]: AircraftState.CheckedIn,
  [FlightStatus.BoardingFinished]: AircraftState.CheckedIn,
  [FlightStatus.TaxiingOut]: AircraftState.Cruise,
  [FlightStatus.InCruise]: AircraftState.Cruise,
  [FlightStatus.TaxiingIn]: AircraftState.Cruise,
  [FlightStatus.OnBlock]: AircraftState.Idle,
  [FlightStatus.OffboardingStarted]: AircraftState.Idle,
  [FlightStatus.OffboardingFinished]: AircraftState.Idle,
  [FlightStatus.Closed]: AircraftState.Idle,
  [FlightStatus.Cancelled]: AircraftState.Idle,
};

const MOST_ENGAGED_FIRST = [
  AircraftState.Cruise,
  AircraftState.CheckedIn,
  AircraftState.Planned,
];

export function aircraftStateFrom(statuses: FlightStatus[]): AircraftState {
  const states = statuses.map((status) => STATE_DURING_FLIGHT[status]);

  return (
    MOST_ENGAGED_FIRST.find((state) => states.includes(state)) ??
    AircraftState.Idle
  );
}
