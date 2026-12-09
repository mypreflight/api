import { WeatherFlightLifecycleListener } from './weather-flight-lifecycle.listener';
import {
  FlightEventScope,
  FlightWasClosedEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { StopMonitoringAirportsWeatherCommand } from '../../command/weather/stop-monitoring-airports-weather.command';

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

describe('WeatherFlightLifecycleListener', () => {
  let commandBus: { execute: jest.Mock };
  let listener: WeatherFlightLifecycleListener;

  beforeEach(() => {
    commandBus = { execute: jest.fn() };
    listener = new WeatherFlightLifecycleListener(commandBus as never);
  });

  it('leaves monitoring to on-block when a flight closes at the stand', async () => {
    await listener.onFlightWasClosed(closedEvent());

    expect(commandBus.execute).not.toHaveBeenCalled();
  });

  it('stops monitoring the airports when a flight closes before on-block', async () => {
    await listener.onFlightWasClosed(closedEvent(true));

    expect(commandBus.execute).toHaveBeenCalledWith(
      new StopMonitoringAirportsWeatherCommand([DEPARTURE_ID, DESTINATION_ID]),
    );
  });
});
