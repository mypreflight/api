import { OsmDataWasImportedEvent } from '../../../../../core/domain/events/dto/airport.event';
import { OsmPullKind } from '../../../model/osm-pull.model';
import { StartAirportOsmPullCommand } from '../../command/osm/start-airport-osm-pull.command';
import { OsmUpdateListener } from './osm-update.listener';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';

describe('OsmUpdateListener', () => {
  const event = new OsmDataWasImportedEvent({ airportId: AIRPORT_ID });

  it('starts on the ground detail once the airport has been imported', async () => {
    const commandBus = { execute: jest.fn().mockResolvedValue(undefined) };

    await new OsmUpdateListener(commandBus as never).onOsmDataWasImported(
      event,
    );

    expect(commandBus.execute).toHaveBeenCalledWith(
      new StartAirportOsmPullCommand(
        AIRPORT_ID,
        OsmPullKind.GroundDetail,
        null,
      ),
    );
  });

  it('survives an import that cannot start', async () => {
    const commandBus = { execute: jest.fn().mockRejectedValue(new Error()) };

    await expect(
      new OsmUpdateListener(commandBus as never).onOsmDataWasImported(event),
    ).resolves.toBeUndefined();
  });
});
