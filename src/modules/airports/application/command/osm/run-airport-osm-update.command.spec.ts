import {
  AerodromeNotFoundError,
  AirportDataTooLargeError,
  OsmProviderUnavailableError,
} from '../../../../../core/provider/osm/error/osm.error';
import { OsmDataWasImportedEvent } from '../../../../../core/domain/events/dto/airport.event';
import { OsmPullFailureReason } from '../../../model/osm-pull.model';
import {
  OSM_UPDATE_HOLD_SECONDS,
  OsmUpdateClaim,
} from '../../../model/osm-update.model';
import { ImportAirportOsmDataCommand } from './import-airport-osm-data.command';
import {
  RunAirportOsmUpdateCommand,
  RunAirportOsmUpdateHandler,
} from './run-airport-osm-update.command';
import { AirportDataChangeKind } from '../../../model/airport-data-change.model';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';

function claim(attempt: number): OsmUpdateClaim {
  return { airportId: AIRPORT_ID, icaoCode: 'EDDW', attempt };
}

describe('RunAirportOsmUpdateHandler', () => {
  let airports: {
    claimNextOsmUpdate: jest.Mock;
    claimOsmUpdate: jest.Mock;
    finishOsmUpdate: jest.Mock;
    recordOsmUpdateFailure: jest.Mock;
  };
  let osmAirportData: { pull: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let eventEmitter: { emit: jest.Mock };
  let dataChanges: { recordFailedImport: jest.Mock };
  let handler: RunAirportOsmUpdateHandler;

  beforeEach(() => {
    airports = {
      claimNextOsmUpdate: jest.fn().mockResolvedValue(claim(1)),
      claimOsmUpdate: jest.fn().mockResolvedValue(claim(1)),
      finishOsmUpdate: jest.fn(),
      recordOsmUpdateFailure: jest.fn(),
    };
    osmAirportData = { pull: jest.fn().mockResolvedValue(undefined) };
    commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    eventEmitter = { emit: jest.fn() };
    dataChanges = { recordFailedImport: jest.fn() };

    handler = new RunAirportOsmUpdateHandler(
      airports as never,
      osmAirportData as never,
      commandBus as never,
      eventEmitter as never,
      dataChanges as never,
    );
  });

  it('takes the airport that waited longest when none is named', async () => {
    await handler.execute(new RunAirportOsmUpdateCommand(null));

    expect(airports.claimNextOsmUpdate).toHaveBeenCalledWith(
      OSM_UPDATE_HOLD_SECONDS,
    );
    expect(airports.claimOsmUpdate).not.toHaveBeenCalled();
  });

  it('takes only the airport named', async () => {
    await handler.execute(new RunAirportOsmUpdateCommand(AIRPORT_ID));

    expect(airports.claimOsmUpdate).toHaveBeenCalledWith(
      AIRPORT_ID,
      OSM_UPDATE_HOLD_SECONDS,
    );
    expect(airports.claimNextOsmUpdate).not.toHaveBeenCalled();
  });

  it('does nothing while no airport waits or another attempt holds it', async () => {
    airports.claimNextOsmUpdate.mockResolvedValue(null);

    await handler.execute(new RunAirportOsmUpdateCommand(null));

    expect(osmAirportData.pull).not.toHaveBeenCalled();
    expect(airports.finishOsmUpdate).not.toHaveBeenCalled();
    expect(airports.recordOsmUpdateFailure).not.toHaveBeenCalled();
  });

  it('reads OpenStreetMap afresh, applies it unreviewed and announces it', async () => {
    await handler.execute(new RunAirportOsmUpdateCommand(null));

    expect(osmAirportData.pull).toHaveBeenCalledWith(
      AIRPORT_ID,
      'EDDW',
      expect.any(String),
    );
    expect(commandBus.execute).toHaveBeenCalledWith(
      new ImportAirportOsmDataCommand(AIRPORT_ID),
    );
    expect(airports.finishOsmUpdate).toHaveBeenCalledWith(AIRPORT_ID);
    const [event] = eventEmitter.emit.mock.lastCall as [unknown];
    expect(event).toBeInstanceOf(OsmDataWasImportedEvent);
    expect(event).toMatchObject({ payload: { airportId: AIRPORT_ID } });
  });

  it('keeps the airport waiting while OpenStreetMap is unavailable', async () => {
    osmAirportData.pull.mockRejectedValue(new OsmProviderUnavailableError());

    await handler.execute(new RunAirportOsmUpdateCommand(null));

    expect(commandBus.execute).not.toHaveBeenCalled();
    expect(dataChanges.recordFailedImport).toHaveBeenCalledWith(
      AIRPORT_ID,
      { kind: AirportDataChangeKind.OsmImport, changedById: null },
      OsmPullFailureReason.Unavailable,
    );
    expect(airports.recordOsmUpdateFailure).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullFailureReason.Unavailable,
      true,
    );
    expect(airports.finishOsmUpdate).not.toHaveBeenCalled();
    expect(eventEmitter.emit).not.toHaveBeenCalled();
  });

  it('gives up after the third attempt', async () => {
    airports.claimNextOsmUpdate.mockResolvedValue(claim(3));
    osmAirportData.pull.mockRejectedValue(new OsmProviderUnavailableError());

    await handler.execute(new RunAirportOsmUpdateCommand(null));

    expect(airports.recordOsmUpdateFailure).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullFailureReason.Unavailable,
      false,
    );
  });

  it.each([
    [
      new AerodromeNotFoundError('EDDW'),
      OsmPullFailureReason.AerodromeNotFound,
    ],
    [new AirportDataTooLargeError('EDDW'), OsmPullFailureReason.TooLarge],
  ])(
    'gives up at once when OpenStreetMap says the airport is the problem (%s)',
    async (error, reason) => {
      osmAirportData.pull.mockRejectedValue(error);

      await handler.execute(new RunAirportOsmUpdateCommand(null));

      expect(airports.recordOsmUpdateFailure).toHaveBeenCalledWith(
        AIRPORT_ID,
        reason,
        false,
      );
    },
  );

  it('tries a failed write again later, like an unavailable read', async () => {
    commandBus.execute.mockRejectedValue(new Error('connection reset'));

    await handler.execute(new RunAirportOsmUpdateCommand(null));

    expect(airports.recordOsmUpdateFailure).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullFailureReason.Unavailable,
      true,
    );
    expect(airports.finishOsmUpdate).not.toHaveBeenCalled();
  });
});
