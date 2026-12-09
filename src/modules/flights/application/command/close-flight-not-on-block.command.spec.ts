import {
  CloseFlightNotOnBlockCommand,
  CloseFlightNotOnBlockHandler,
} from './close-flight-not-on-block.command';
import { FlightStatus } from '../../model/flight.model';
import { FlightWasClosedEvent } from '../../../../core/domain/events/dto/flight.events';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { Flight } from '../../model/aggregate/flight.aggregate';
import {
  FIXTURE_DESTINATION_ID,
  FIXTURE_FLIGHT_ID,
  flightIn,
} from '../../model/aggregate/flight.fixture';
import { AbandonedFlightHasMovedOnError } from '../../model/error/abandoned-flight.error';

describe('CloseFlightNotOnBlockHandler', () => {
  let flightsRepository: { load: jest.Mock; saveAutomaticClose: jest.Mock };
  let diversionRepository: { get: jest.Mock };
  let emitter: { emitAsync: jest.Mock };
  let handler: CloseFlightNotOnBlockHandler;

  const saved = (): Flight =>
    flightsRepository.saveAutomaticClose.mock.calls[0][0];
  const emitted = () =>
    emitter.emitAsync.mock.calls[0][1] as FlightWasClosedEvent;

  function given(flight: Flight): void {
    flightsRepository.load.mockResolvedValue(flight);
  }

  beforeEach(() => {
    flightsRepository = { load: jest.fn(), saveAutomaticClose: jest.fn() };
    diversionRepository = {
      get: jest
        .fn()
        .mockResolvedValue({ airport: { id: 'diversion-airport' } }),
    };
    emitter = { emitAsync: jest.fn() };
    handler = new CloseFlightNotOnBlockHandler(
      flightsRepository as never,
      diversionRepository as never,
      new DomainEventEmitter(emitter as never),
    );
  });

  it('closes a flight left taxiing in at its destination', async () => {
    given(flightIn(FlightStatus.TaxiingIn));

    await handler.execute(new CloseFlightNotOnBlockCommand(FIXTURE_FLIGHT_ID));

    expect(saved().status).toBe(FlightStatus.Closed);
    expect(diversionRepository.get).not.toHaveBeenCalled();
    expect(emitted().payload.closedBeforeOnBlock?.landingAirportId).toBe(
      FIXTURE_DESTINATION_ID,
    );
  });

  it('closes a diverted flight at its diversion airport', async () => {
    given(flightIn(FlightStatus.TaxiingIn, { isDiversionDeclared: true }));

    await handler.execute(new CloseFlightNotOnBlockCommand(FIXTURE_FLIGHT_ID));

    expect(diversionRepository.get).toHaveBeenCalledWith(FIXTURE_FLIGHT_ID);
    expect(emitted().payload.closedBeforeOnBlock?.landingAirportId).toBe(
      'diversion-airport',
    );
  });

  it('leaves a flight that reached the stand in the meantime', async () => {
    given(flightIn(FlightStatus.OnBlock));

    await expect(
      handler.execute(new CloseFlightNotOnBlockCommand(FIXTURE_FLIGHT_ID)),
    ).rejects.toThrow(AbandonedFlightHasMovedOnError);
    expect(flightsRepository.saveAutomaticClose).not.toHaveBeenCalled();
    expect(emitter.emitAsync).not.toHaveBeenCalled();
  });
});
