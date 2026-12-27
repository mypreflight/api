import { AirportNotFoundError } from '../../../model/error/airport.error';
import { RefreshWeatherCommand } from './refresh-weather.command';
import {
  RequestAirportWeatherCommand,
  RequestAirportWeatherHandler,
} from './request-airport-weather.command';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';

describe('RequestAirportWeatherHandler', () => {
  const airportsRepository = {
    exists: jest.fn(),
    claimWeatherRequest: jest.fn(),
  };
  const commandBus = { execute: jest.fn() };
  const handler = new RequestAirportWeatherHandler(
    airportsRepository as never,
    commandBus as never,
  );
  const command = new RequestAirportWeatherCommand(AIRPORT_ID);

  beforeEach(() => {
    jest.resetAllMocks();
    airportsRepository.exists.mockResolvedValue(true);
    airportsRepository.claimWeatherRequest.mockResolvedValue(true);
  });

  it('refreshes the airport once it is claimed', async () => {
    await handler.execute(command);

    expect(airportsRepository.claimWeatherRequest).toHaveBeenCalledWith(
      AIRPORT_ID,
      5 * 60 * 1000,
      30,
    );
    expect(commandBus.execute.mock.calls).toEqual([
      [new RefreshWeatherCommand([AIRPORT_ID])],
    ]);
  });

  it('asks no source while the airport is held, monitored or too many are asked for', async () => {
    airportsRepository.claimWeatherRequest.mockResolvedValue(false);

    await handler.execute(command);

    expect(commandBus.execute).not.toHaveBeenCalled();
  });

  it('refuses an airport that does not exist', async () => {
    airportsRepository.exists.mockResolvedValue(false);

    await expect(handler.execute(command)).rejects.toThrow(
      AirportNotFoundError,
    );
    expect(airportsRepository.claimWeatherRequest).not.toHaveBeenCalled();
  });
});
