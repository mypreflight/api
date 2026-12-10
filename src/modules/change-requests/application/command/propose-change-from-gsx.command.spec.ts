import {
  ProposeChangeFromGsxCommand,
  ProposeChangeFromGsxHandler,
} from './propose-change-from-gsx.command';
import {
  ChangeRequestResource,
  ChangeRequestSource,
} from '../../model/change-request.model';
import { PARKING_POSITION_FIELDS } from '../../model/parking-position-change.model';

const STAND_ID = '8006da3f-2b30-47b5-b663-d526922ea4fa';
const REQUEST_ID = '1c5180ce-c48a-4521-8c19-b621e2e89a05';

describe('ProposeChangeFromGsxHandler', () => {
  let repository: { listChangesBySource: jest.Mock; create: jest.Mock };
  let target: {
    fields: typeof PARKING_POSITION_FIELDS;
    validate: jest.Mock;
    read: jest.Mock;
  };
  let handler: ProposeChangeFromGsxHandler;

  function propose(changes: object): Promise<string | null> {
    return handler.execute(
      new ProposeChangeFromGsxCommand(
        ChangeRequestResource.parkingPosition,
        STAND_ID,
        changes,
      ),
    );
  }

  beforeEach(() => {
    repository = {
      listChangesBySource: jest.fn().mockResolvedValue([]),
      create: jest.fn().mockResolvedValue(REQUEST_ID),
    };
    target = {
      fields: PARKING_POSITION_FIELDS,
      validate: jest.fn().mockResolvedValue(undefined),
      read: jest.fn().mockResolvedValue({
        bridge: 'yes',
        fuelingOptions: 'truck',
        maxWingspan: null,
        coordinates: { latitude: 51.4706, longitude: -0.4877 },
      }),
    };
    handler = new ProposeChangeFromGsxHandler(
      repository as never,
      { for: () => target } as never,
    );
  });

  it('files the fields that differ as a GSX proposal with no requester', async () => {
    const id = await propose({
      bridge: 'yes',
      fuelingOptions: 'hydrant',
      maxWingspan: 82,
    });

    expect(id).toBe(REQUEST_ID);
    expect(repository.listChangesBySource).toHaveBeenCalledWith(
      ChangeRequestSource.gsx,
      ChangeRequestResource.parkingPosition,
      STAND_ID,
    );
    expect(repository.create).toHaveBeenCalledWith({
      resource: ChangeRequestResource.parkingPosition,
      targetId: STAND_ID,
      changes: { fuelingOptions: 'hydrant', maxWingspan: 82 },
      source: ChangeRequestSource.gsx,
      requestedById: null,
    });
  });

  it('leaves out every field GSX proposed for the stand before', async () => {
    repository.listChangesBySource.mockResolvedValue([{ maxWingspan: 65 }]);

    await propose({ fuelingOptions: 'hydrant', maxWingspan: 82 });

    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ changes: { fuelingOptions: 'hydrant' } }),
    );
  });

  it('files nothing when every field is current or proposed before', async () => {
    repository.listChangesBySource.mockResolvedValue([{ maxWingspan: 82 }]);

    const id = await propose({ bridge: 'yes', maxWingspan: 82 });

    expect(id).toBeNull();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('ignores a field the stand does not have', async () => {
    const id = await propose({ wingletType: 'sharklet' });

    expect(id).toBeNull();
    expect(repository.create).not.toHaveBeenCalled();
  });
});
