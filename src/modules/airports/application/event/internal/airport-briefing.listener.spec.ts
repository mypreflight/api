import {
  AirportWasCreatedEvent,
  OsmDataWasImportedEvent,
} from '../../../../../core/domain/events/dto/airport.event';
import { LoadAirportNotamsCommand } from '../../command/notam/load-airport-notams.command';
import { ReadNotamChangesCommand } from '../../command/notam/read-notam-changes.command';
import { RefreshWeatherCommand } from '../../command/weather/refresh-weather.command';
import { AirportBriefingListener } from './airport-briefing.listener';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';

describe('AirportBriefingListener', () => {
  const commandBus = { execute: jest.fn() };
  const scheduledJobs = { runExclusively: jest.fn() };
  const listener = new AirportBriefingListener(
    commandBus as never,
    scheduledJobs as never,
  );
  const created = (icaoCode: string, isFromFlightPlan = true) =>
    new AirportWasCreatedEvent({
      airportId: AIRPORT_ID,
      icaoCode,
      isFromFlightPlan,
    });

  beforeEach(() => {
    jest.resetAllMocks();
    scheduledJobs.runExclusively.mockImplementation(
      (_job: string, _seconds: number, run: () => Promise<void>) => run(),
    );
  });

  it('brings the weather and the NOTAMs of an airport a flight plan brought', async () => {
    await listener.onAirportWasCreated(created('EDXW'));

    expect(commandBus.execute.mock.calls).toEqual([
      [new RefreshWeatherCommand([AIRPORT_ID])],
      [new LoadAirportNotamsCommand(AIRPORT_ID)],
    ]);
  });

  it('leaves the NOTAMs to the scheduler while the FAA may not be read', async () => {
    scheduledJobs.runExclusively.mockResolvedValue(undefined);

    await listener.onAirportWasCreated(created('EDXW'));

    expect(commandBus.execute.mock.calls).toEqual([
      [new RefreshWeatherCommand([AIRPORT_ID])],
    ]);
  });

  it('leaves the NOTAMs of an airport Operations add to the daily load', async () => {
    await listener.onAirportWasCreated(created('EDXW', false));

    expect(commandBus.execute.mock.calls).toEqual([
      [new RefreshWeatherCommand([AIRPORT_ID])],
    ]);
    expect(scheduledJobs.runExclusively).not.toHaveBeenCalled();
  });

  it('never asks the FAA about a local code', async () => {
    await listener.onAirportWasCreated(created('PL01'));

    expect(scheduledJobs.runExclusively).not.toHaveBeenCalled();
  });

  it('reads the ATIS again once the airport has runways', async () => {
    await listener.onOsmDataWasImported(
      new OsmDataWasImportedEvent({ airportId: AIRPORT_ID }),
    );

    expect(commandBus.execute).toHaveBeenCalledWith(
      new RefreshWeatherCommand([AIRPORT_ID]),
    );
  });

  it('reads what the FAA changed when a flight plan asks for it', async () => {
    await listener.onNotamRefreshWasRequested();

    expect(commandBus.execute).toHaveBeenCalledWith(
      new ReadNotamChangesCommand(),
    );
  });

  it('survives sources that fail', async () => {
    commandBus.execute.mockRejectedValue(new Error('down'));

    await expect(
      listener.onAirportWasCreated(created('EDXW')),
    ).resolves.toBeUndefined();
  });
});
