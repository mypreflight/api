import {
  AerodromeNotFoundError,
  OsmProviderUnavailableError,
} from '../../../../../core/provider/osm/error/osm.error';
import {
  OSM_PULL_ATTEMPTS,
  OsmPullFailureReason,
  OsmPullKind,
  OsmPullStatus,
} from '../../../model/osm-pull.model';
import { EMPTY_GROUND_DETAIL } from '../../../model/ground-detail.model';
import {
  RunAirportOsmPullCommand,
  RunAirportOsmPullHandler,
} from './run-airport-osm-pull.command';
import { AirportDataChangeKind } from '../../../model/airport-data-change.model';
import { ProposedResource } from '../../../model/osm-upgrade.model';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';
const STARTED_AT = new Date('2026-12-17T12:15:00Z');

const AIRPORT = { icaoCode: 'EDDW' };
const GROUND_READ = { detail: EMPTY_GROUND_DETAIL, readerVersion: '2.2.0' };
const STARTER_ID = '721ab705-8608-4386-86b4-2f391a3655a7';

describe('RunAirportOsmPullHandler', () => {
  let osmAirportData: {
    readAirport: jest.Mock;
    readGroundDetail: jest.Mock;
    retain: jest.Mock;
    storeGroundDetail: jest.Mock;
  };
  let jobs: { save: jest.Mock; remove: jest.Mock };
  let dataChanges: { recordImport: jest.Mock; recordFailedImport: jest.Mock };

  function handler(retryDelaySeconds: string): RunAirportOsmPullHandler {
    const config = { get: jest.fn().mockReturnValue(retryDelaySeconds) };

    return new RunAirportOsmPullHandler(
      osmAirportData as never,
      jobs as never,
      dataChanges as never,
      config as never,
    );
  }

  const command = new RunAirportOsmPullCommand(
    AIRPORT_ID,
    'EDDW',
    OsmPullKind.Infrastructure,
    STARTED_AT,
    STARTER_ID,
  );

  beforeEach(() => {
    osmAirportData = {
      readAirport: jest.fn().mockResolvedValue(AIRPORT),
      readGroundDetail: jest.fn().mockResolvedValue(GROUND_READ),
      retain: jest.fn(),
      storeGroundDetail: jest.fn(),
    };
    jobs = { save: jest.fn(), remove: jest.fn() };
    dataChanges = { recordImport: jest.fn(), recordFailedImport: jest.fn() };
  });

  afterEach(() => jest.useRealTimers());

  it('reads the airport and its ground detail, then retains both and forgets the job', async () => {
    await handler('0').execute(command);

    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(1);
    expect(osmAirportData.readGroundDetail).toHaveBeenCalledTimes(1);
    expect(osmAirportData.retain).toHaveBeenCalledWith(AIRPORT_ID, 'EDDW', {
      data: AIRPORT,
      groundDetail: EMPTY_GROUND_DETAIL,
      groundDetailFailure: null,
      pulledAt: expect.any(String),
    });
    expect(osmAirportData.storeGroundDetail).not.toHaveBeenCalled();
    expect(jobs.remove).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullKind.Infrastructure,
    );
  });

  it('retains the rest when every read of the ground detail fails, and says why', async () => {
    osmAirportData.readGroundDetail.mockRejectedValue(
      new OsmProviderUnavailableError(),
    );

    await handler('0').execute(command);

    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(1);
    expect(osmAirportData.readGroundDetail).toHaveBeenCalledTimes(
      OSM_PULL_ATTEMPTS,
    );
    expect(osmAirportData.retain).toHaveBeenCalledWith(
      AIRPORT_ID,
      'EDDW',
      expect.objectContaining({
        data: AIRPORT,
        groundDetail: null,
        groundDetailFailure: OsmPullFailureReason.Unavailable,
      }),
    );
    expect(jobs.save).not.toHaveBeenCalledWith(
      expect.objectContaining({ status: OsmPullStatus.Failed }),
    );
    expect(jobs.remove).toHaveBeenCalled();
  });

  it('starts the count again for the ground detail', async () => {
    osmAirportData.readAirport
      .mockRejectedValueOnce(new OsmProviderUnavailableError())
      .mockResolvedValueOnce(AIRPORT);

    await handler('0').execute(command);

    expect(jobs.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        status: OsmPullStatus.Pulling,
        attempt: 1,
        failure: null,
      }),
    );
  });

  it('reads again while OpenStreetMap is unavailable, then fails after the last read', async () => {
    osmAirportData.readAirport.mockRejectedValue(
      new OsmProviderUnavailableError(),
    );

    await handler('0').execute(command);

    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(OSM_PULL_ATTEMPTS);
    expect(
      jobs.save.mock.calls.map(([job]) => [job.status, job.attempt]),
    ).toEqual([
      [OsmPullStatus.Pulling, 2],
      [OsmPullStatus.Pulling, 3],
      [OsmPullStatus.Failed, 3],
    ]);
    expect(jobs.save.mock.lastCall?.[0]).toEqual({
      airportId: AIRPORT_ID,
      kind: OsmPullKind.Infrastructure,
      status: OsmPullStatus.Failed,
      startedAt: STARTED_AT,
      attempt: 3,
      failure: {
        reason: OsmPullFailureReason.Unavailable,
        message: 'OpenStreetMap airport data is unavailable.',
      },
    });
    expect(jobs.remove).not.toHaveBeenCalled();
  });

  it('succeeds on a later read', async () => {
    osmAirportData.readAirport
      .mockRejectedValueOnce(new OsmProviderUnavailableError())
      .mockResolvedValueOnce(AIRPORT);

    await handler('0').execute(command);

    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(2);
    expect(jobs.remove).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullKind.Infrastructure,
    );
  });

  it('fails at once when OpenStreetMap holds no such aerodrome', async () => {
    osmAirportData.readAirport.mockRejectedValue(
      new AerodromeNotFoundError('EDDW'),
    );

    await handler('0').execute(command);

    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(1);
    expect(jobs.save).toHaveBeenCalledWith(
      expect.objectContaining({
        status: OsmPullStatus.Failed,
        attempt: 1,
        failure: expect.objectContaining({
          reason: OsmPullFailureReason.AerodromeNotFound,
        }),
      }),
    );
  });

  it('stores the ground detail when that is what the pull reads', async () => {
    osmAirportData.readGroundDetail
      .mockRejectedValueOnce(new OsmProviderUnavailableError())
      .mockResolvedValueOnce(GROUND_READ);

    await handler('0').execute(
      new RunAirportOsmPullCommand(
        AIRPORT_ID,
        'EDDW',
        OsmPullKind.GroundDetail,
        STARTED_AT,
        STARTER_ID,
      ),
    );

    expect(osmAirportData.readGroundDetail).toHaveBeenCalledTimes(2);
    expect(osmAirportData.storeGroundDetail).toHaveBeenCalledWith(
      AIRPORT_ID,
      EMPTY_GROUND_DETAIL,
      expect.any(Date),
    );
    expect(osmAirportData.readAirport).not.toHaveBeenCalled();
    expect(jobs.save).toHaveBeenCalledWith(
      expect.objectContaining({ kind: OsmPullKind.GroundDetail, attempt: 2 }),
    );
    expect(jobs.remove).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullKind.GroundDetail,
    );
  });

  it('records the ground detail it stored, and the read that failed', async () => {
    const origin = {
      kind: AirportDataChangeKind.GroundDetailImport,
      changedById: STARTER_ID,
    };
    const groundCommand = new RunAirportOsmPullCommand(
      AIRPORT_ID,
      'EDDW',
      OsmPullKind.GroundDetail,
      STARTED_AT,
      STARTER_ID,
    );

    await handler('0').execute(groundCommand);

    expect(dataChanges.recordImport).toHaveBeenCalledWith(
      AIRPORT_ID,
      origin,
      '2.2.0',
      [expect.objectContaining({ resource: ProposedResource.GroundDetail })],
    );

    osmAirportData.readGroundDetail.mockRejectedValue(
      new OsmProviderUnavailableError(),
    );
    await handler('0').execute(groundCommand);

    expect(dataChanges.recordFailedImport).toHaveBeenCalledWith(
      AIRPORT_ID,
      origin,
      OsmPullFailureReason.Unavailable,
    );
  });

  it('records nothing for a read that only waits for a review', async () => {
    await handler('0').execute(command);

    expect(dataChanges.recordImport).not.toHaveBeenCalled();
    expect(dataChanges.recordFailedImport).not.toHaveBeenCalled();
  });

  it('waits a minute before the second read and two before the third', async () => {
    jest.useFakeTimers();
    osmAirportData.readAirport.mockRejectedValue(
      new OsmProviderUnavailableError(),
    );

    const running = handler('60').execute(command);

    await jest.advanceTimersByTimeAsync(59_999);
    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(2);

    await jest.advanceTimersByTimeAsync(119_999);
    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(1);
    expect(osmAirportData.readAirport).toHaveBeenCalledTimes(3);

    await running;
  });
});
