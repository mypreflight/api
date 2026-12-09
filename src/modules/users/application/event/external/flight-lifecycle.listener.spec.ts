import { FlightLifecycleListener } from './flight-lifecycle.listener';
import {
  FlightEventScope,
  FlightWasClosedEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { GetFlightCompletionStatsQuery } from '../../../../flights/application/query/get-flight-completion-stats.query';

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

const CAPTAIN_ID = '9594dca9-cd62-4391-908a-a9a6fcae3730';

describe('FlightLifecycleListener (users)', () => {
  let usersRepository: {
    clearCurrentFlight: jest.Mock;
    setLastAirport: jest.Mock;
  };
  let travelRepository: { finishPerformingFlight: jest.Mock };
  let queryBus: { execute: jest.Mock };
  let listener: FlightLifecycleListener;

  beforeEach(() => {
    usersRepository = {
      clearCurrentFlight: jest.fn(),
      setLastAirport: jest.fn(),
    };
    travelRepository = { finishPerformingFlight: jest.fn() };
    queryBus = {
      execute: jest.fn().mockResolvedValue({ captainId: CAPTAIN_ID }),
    };
    listener = new FlightLifecycleListener(
      usersRepository as never,
      travelRepository as never,
      queryBus as never,
    );
  });

  it('only clears the current flight when a flight closes at the stand', async () => {
    await listener.onFlightWasClosed(closedEvent());

    expect(usersRepository.clearCurrentFlight).toHaveBeenCalledWith(FLIGHT_ID);
    expect(usersRepository.setLastAirport).not.toHaveBeenCalled();
    expect(travelRepository.finishPerformingFlight).not.toHaveBeenCalled();
  });

  it('brings the captain to the landing airport when a flight closes before on-block', async () => {
    await listener.onFlightWasClosed(closedEvent(true));

    expect(usersRepository.clearCurrentFlight).toHaveBeenCalledWith(FLIGHT_ID);
    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetFlightCompletionStatsQuery(FLIGHT_ID),
    );
    expect(usersRepository.setLastAirport).toHaveBeenCalledWith(
      CAPTAIN_ID,
      DESTINATION_ID,
    );
    expect(travelRepository.finishPerformingFlight).toHaveBeenCalledWith(
      CAPTAIN_ID,
      FLIGHT_ID,
    );
  });
});
