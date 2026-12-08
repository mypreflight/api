import { PullAirportOsmDataQuery } from '../../query/osm/pull-airport-osm-data.query';
import { PushAirportOsmDataCommand } from './push-airport-osm-data.command';
import {
  ImportAirportOsmDataCommand,
  ImportAirportOsmDataHandler,
} from './import-airport-osm-data.command';
import {
  AirportOsmPushResult,
  ProposedChange,
  ProposedResource,
  ProposedStatus,
} from '../../../model/osm-upgrade.model';

const AIRPORT_ID = 'e7ddf78f-d83f-4d1f-b90e-914bd83a0e0d';

function change(
  resource: ProposedResource,
  label: string,
  status: ProposedStatus,
): ProposedChange {
  return {
    key: `${resource}:${label}`,
    resource,
    label,
    status,
    fields: [],
    requires: [],
  };
}

const PUSH_RESULT: AirportOsmPushResult = {
  airportId: AIRPORT_ID,
  icaoCode: 'EDDW',
  totals: { added: 2, removed: 0, updated: 1, skipped: 0, failed: 0 },
  changes: [],
};

describe('ImportAirportOsmDataHandler', () => {
  let queryBus: { execute: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let handler: ImportAirportOsmDataHandler;

  beforeEach(() => {
    queryBus = {
      execute: jest.fn().mockResolvedValue({
        changes: [
          change(ProposedResource.Airport, 'shape', ProposedStatus.Updated),
          change(ProposedResource.Runway, '09', ProposedStatus.Added),
          change(ProposedResource.Runway, '27', ProposedStatus.Added),
          change(ProposedResource.Runway, '14', ProposedStatus.NotChanged),
          change(ProposedResource.Gate, '6', ProposedStatus.Removed),
        ],
      }),
    };
    commandBus = { execute: jest.fn().mockResolvedValue(PUSH_RESULT) };
    handler = new ImportAirportOsmDataHandler(
      queryBus as never,
      commandBus as never,
    );
  });

  it('pulls the airport from OpenStreetMap', async () => {
    await handler.execute(new ImportAirportOsmDataCommand(AIRPORT_ID));

    expect(queryBus.execute).toHaveBeenCalledWith(
      new PullAirportOsmDataQuery(AIRPORT_ID),
    );
  });

  it('pushes every addition and update, unreviewed, and never a removal', async () => {
    const result = await handler.execute(
      new ImportAirportOsmDataCommand(AIRPORT_ID),
    );

    expect(commandBus.execute).toHaveBeenCalledWith(
      new PushAirportOsmDataCommand(
        AIRPORT_ID,
        ['airport:shape', 'runway:09', 'runway:27'],
        false,
      ),
    );
    expect(result).toBe(PUSH_RESULT);
  });

  it('writes nothing when OpenStreetMap cannot be read', async () => {
    queryBus.execute.mockRejectedValue(new Error('Overpass is down'));

    await expect(
      handler.execute(new ImportAirportOsmDataCommand(AIRPORT_ID)),
    ).rejects.toThrow('Overpass is down');
    expect(commandBus.execute).not.toHaveBeenCalled();
  });
});
