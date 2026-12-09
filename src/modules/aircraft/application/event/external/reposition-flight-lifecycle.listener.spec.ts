import { RepositionFlightLifecycleListener } from './reposition-flight-lifecycle.listener';
import {
  FlightEventScope,
  FlightWasClosedEvent,
} from '../../../../../core/domain/events/dto/flight.events';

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

describe('RepositionFlightLifecycleListener', () => {
  let repositionRepository: { finishPerformingFlight: jest.Mock };
  let listener: RepositionFlightLifecycleListener;

  beforeEach(() => {
    repositionRepository = { finishPerformingFlight: jest.fn() };
    listener = new RepositionFlightLifecycleListener(
      {} as never,
      repositionRepository as never,
      {} as never,
    );
  });

  it('leaves the reposition to on-block when a flight closes at the stand', async () => {
    await listener.onFlightWasClosed(closedEvent());

    expect(repositionRepository.finishPerformingFlight).not.toHaveBeenCalled();
  });

  it('finishes the reposition when a flight closes before on-block', async () => {
    await listener.onFlightWasClosed(closedEvent(true));

    expect(repositionRepository.finishPerformingFlight).toHaveBeenCalledWith(
      AIRCRAFT_ID,
      FLIGHT_ID,
    );
  });
});
