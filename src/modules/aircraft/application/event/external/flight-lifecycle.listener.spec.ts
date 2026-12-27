import { FlightLifecycleListener } from './flight-lifecycle.listener';
import { AircraftState } from '../../../model/aircraft.model';
import {
  FlightEventScope,
  FlightWasClosedEvent,
  FlightWasRemovedEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { GetAircraftFlightHistoryQuery } from '../../../../flights/application/query/get-aircraft-flight-history.query';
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

const STAND_ID = '6f61b791-841a-4fd3-b071-7918ad20d559';

describe('FlightLifecycleListener (aircraft)', () => {
  let aircraftRepository: {
    updateState: jest.Mock;
    updateLastLocation: jest.Mock;
  };
  let queryBus: { execute: jest.Mock };
  let listener: FlightLifecycleListener;

  beforeEach(() => {
    aircraftRepository = {
      updateState: jest.fn(),
      updateLastLocation: jest.fn(),
    };
    queryBus = { execute: jest.fn().mockResolvedValue(STAND_ID) };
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

  it.each([
    { remaining: [], state: AircraftState.Idle },
    { remaining: [FlightStatus.Ready], state: AircraftState.Planned },
    { remaining: [FlightStatus.InCruise], state: AircraftState.Cruise },
  ])(
    'leaves the aircraft $state after a removal when $remaining remain',
    async ({ remaining, state }) => {
      queryBus.execute.mockResolvedValue({
        flights: remaining.map((status) => ({ status })),
      });

      await listener.onFlightWasRemoved(
        new FlightWasRemovedEvent({
          flightId: FLIGHT_ID,
          scope: FlightEventScope.Operations,
          actorId: null,
          aircraftId: AIRCRAFT_ID,
        }),
      );

      expect(queryBus.execute).toHaveBeenCalledWith(
        new GetAircraftFlightHistoryQuery(AIRCRAFT_ID),
      );
      expect(aircraftRepository.updateState).toHaveBeenCalledWith(
        AIRCRAFT_ID,
        state,
      );
    },
  );
});
