import { Logger } from '@nestjs/common';
import { FlightWasCreatedEvent } from '../../../../core/domain/events/dto/flight.events';
import { AirportType } from '../../../airports/model/airport.model';
import { FlightEventScope } from '../../../flights/model/event.model';
import { RequestPostcardDrawingCommand } from '../command/postcard/request-postcard-drawing.command';
import { PlannedFlightListener } from './planned-flight.listener';

const event = new FlightWasCreatedEvent({
  flightId: 'd4a25ef2-39cf-484c-af00-a548999e8699',
  scope: FlightEventScope.Operations,
  actorId: '721ab705-8608-4386-86b4-2f391a3655a7',
  aircraftId: 'a10c21e3-3ac1-4265-9d12-da9baefa2d98',
});

const flight = {
  airports: [
    { type: AirportType.Departure, city: { id: 'frankfurt' } },
    { type: AirportType.DestinationAlternate, city: { id: 'shannon' } },
    { type: AirportType.Destination, city: { id: 'knock' } },
  ],
};

describe('PlannedFlightListener', () => {
  it('asks for the postcard of the destination only, never of an alternate', async () => {
    const queryBus = { execute: jest.fn().mockResolvedValue(flight) };
    const commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    const listener = new PlannedFlightListener(
      queryBus as never,
      commandBus as never,
    );

    await listener.onFlightWasCreated(event);

    expect(commandBus.execute.mock.calls).toEqual([
      [new RequestPostcardDrawingCommand('knock')],
    ]);
  });

  it('never fails the flight that was created', async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
    const listener = new PlannedFlightListener(
      { execute: jest.fn().mockRejectedValue(new Error('no flight')) } as never,
      { execute: jest.fn() } as never,
    );

    await expect(listener.onFlightWasCreated(event)).resolves.toBeUndefined();
  });
});
