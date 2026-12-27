import { FlightLifecycleListener } from './flight-lifecycle.listener';
import { AircraftState } from '../../../model/aircraft.model';
import {
  FlightEventScope,
  FlightWasClosedEvent,
  FlightWasCreatedEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { ListAircraftFlightStatusesQuery } from '../../../../flights/application/query/list-aircraft-flight-statuses.query';
import { FlightStatus } from '../../../../flights/model/flight.model';
import { GetArrivalParkingPositionQuery } from '../../../../flights/application/query/get-arrival-parking-position.query';

const FLIGHT_ID = '241c0afe-f90b-4a53-9627-55410e971398';
const AIRCRAFT_ID = '05188bea-79b2-48a3-ac80-c3439634ba3d';
const DESTINATION_ID = 'd813ec2a-7cf2-4dc1-b9bd-9f34bb5ff69d';
const DEPARTURE_ID = '42fe36d0-e147-4c61-8ddf-38a354c332db';

function closedEvent(closedBeforeOnBlock = false): FlightWasClosedEvent {
  return new FlightWasClosedEvent({
    flightId: FLIGHT_ID,
    scope: FlightEventScope.Operations,
    actorId: null,
    aircraftId: AIRCRAFT_ID,
    ...(closedBeforeOnBlock && {
      closedBeforeOnBlock: {
        landingAirportId: DESTINATION_ID,
        airportIds: [DEPARTURE_ID, DESTINATION_ID],
      },
    }),
  });
}

const AIRCRAFT_EVENT = {
  flightId: FLIGHT_ID,
  scope: FlightEventScope.Operations,
  actorId: null,
  aircraftId: AIRCRAFT_ID,
};

const STAND_ID = '6f61b791-841a-4fd3-b071-7918ad20d559';

describe('FlightLifecycleListener (aircraft)', () => {
  let aircraftRepository: {
    updateState: jest.Mock;
    updateLastLocation: jest.Mock;
  };
  let queryBus: { execute: jest.Mock };
  let listener: FlightLifecycleListener;

  function flightsNowHold(statuses: FlightStatus[]): void {
    queryBus.execute.mockImplementation((query: unknown) =>
      Promise.resolve(
        query instanceof GetArrivalParkingPositionQuery ? STAND_ID : statuses,
      ),
    );
  }

  beforeEach(() => {
    aircraftRepository = {
      updateState: jest.fn(),
      updateLastLocation: jest.fn(),
    };
    queryBus = { execute: jest.fn() };
    flightsNowHold([FlightStatus.Closed]);
    listener = new FlightLifecycleListener(
      aircraftRepository as never,
      queryBus as never,
    );
  });

  it('idles the aircraft where it is when a flight closes at the stand', async () => {
    await listener.onFlightWasClosed(closedEvent());

    expect(aircraftRepository.updateState).toHaveBeenCalledWith(
      AIRCRAFT_ID,
      AircraftState.Idle,
    );
    expect(aircraftRepository.updateLastLocation).not.toHaveBeenCalled();
  });

  it('parks the aircraft at the landing airport when a flight closes before on-block', async () => {
    await listener.onFlightWasClosed(closedEvent(true));

    expect(aircraftRepository.updateState).toHaveBeenCalledWith(
      AIRCRAFT_ID,
      AircraftState.Idle,
    );
    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetArrivalParkingPositionQuery(FLIGHT_ID),
    );
    expect(aircraftRepository.updateLastLocation).toHaveBeenCalledWith(
      AIRCRAFT_ID,
      DESTINATION_ID,
      STAND_ID,
      expect.any(Date),
    );
  });

  it('keeps the aircraft planned when a flight closes while another is planned', async () => {
    flightsNowHold([FlightStatus.Closed, FlightStatus.Ready]);

    await listener.onFlightWasClosed(closedEvent());

    expect(aircraftRepository.updateState).toHaveBeenCalledWith(
      AIRCRAFT_ID,
      AircraftState.Planned,
    );
  });

  it.each([
    { held: [], state: AircraftState.Idle },
    { held: [FlightStatus.Ready], state: AircraftState.Planned },
    {
      held: [FlightStatus.Created, FlightStatus.CheckedIn],
      state: AircraftState.CheckedIn,
    },
    {
      held: [FlightStatus.Created, FlightStatus.InCruise],
      state: AircraftState.Cruise,
    },
  ])(
    'leaves the aircraft $state when its flights are $held',
    async ({ held, state }) => {
      flightsNowHold(held);

      await listener.onFlightsChanged(
        new FlightWasCreatedEvent(AIRCRAFT_EVENT),
      );

      expect(queryBus.execute).toHaveBeenCalledWith(
        new ListAircraftFlightStatusesQuery(AIRCRAFT_ID),
      );
      expect(aircraftRepository.updateState).toHaveBeenCalledWith(
        AIRCRAFT_ID,
        state,
      );
    },
  );
});
