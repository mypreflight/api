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
import {
  RunAirportOsmPullCommand,
  RunAirportOsmPullHandler,
} from './run-airport-osm-pull.command';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';
const STARTED_AT = new Date('2026-12-17T12:15:00Z');

describe('RunAirportOsmPullHandler', () => {
  let osmAirportData: { pull: jest.Mock; importGroundDetail: jest.Mock };
  let jobs: { save: jest.Mock; remove: jest.Mock };

  function handler(retryDelaySeconds: string): RunAirportOsmPullHandler {
    const config = { get: jest.fn().mockReturnValue(retryDelaySeconds) };

    return new RunAirportOsmPullHandler(
      osmAirportData as never,
      jobs as never,
      config as never,
    );
  }

  const command = new RunAirportOsmPullCommand(
    AIRPORT_ID,
    'EDDW',
    OsmPullKind.Infrastructure,
    STARTED_AT,
  );

  beforeEach(() => {
    osmAirportData = { pull: jest.fn(), importGroundDetail: jest.fn() };
    jobs = { save: jest.fn(), remove: jest.fn() };
  });

  afterEach(() => jest.useRealTimers());

  it('retains the pull and forgets the job once OpenStreetMap answers', async () => {
    osmAirportData.pull.mockResolvedValue(undefined);

    await handler('0').execute(command);

    expect(osmAirportData.pull).toHaveBeenCalledTimes(1);
    expect(jobs.remove).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullKind.Infrastructure,
    );
    expect(jobs.save).not.toHaveBeenCalled();
  });

  it('reads again while OpenStreetMap is unavailable, then fails after the last read', async () => {
    osmAirportData.pull.mockRejectedValue(new OsmProviderUnavailableError());

    await handler('0').execute(command);

    expect(osmAirportData.pull).toHaveBeenCalledTimes(OSM_PULL_ATTEMPTS);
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
    osmAirportData.pull
      .mockRejectedValueOnce(new OsmProviderUnavailableError())
      .mockResolvedValueOnce(undefined);

    await handler('0').execute(command);

    expect(osmAirportData.pull).toHaveBeenCalledTimes(2);
    expect(jobs.remove).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullKind.Infrastructure,
    );
  });

  it('fails at once when OpenStreetMap holds no such aerodrome', async () => {
    osmAirportData.pull.mockRejectedValue(new AerodromeNotFoundError('EDDW'));

    await handler('0').execute(command);

    expect(osmAirportData.pull).toHaveBeenCalledTimes(1);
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
    osmAirportData.importGroundDetail
      .mockRejectedValueOnce(new OsmProviderUnavailableError())
      .mockResolvedValueOnce(undefined);

    await handler('0').execute(
      new RunAirportOsmPullCommand(
        AIRPORT_ID,
        'EDDW',
        OsmPullKind.GroundDetail,
        STARTED_AT,
      ),
    );

    expect(osmAirportData.importGroundDetail).toHaveBeenCalledTimes(2);
    expect(osmAirportData.importGroundDetail).toHaveBeenCalledWith(
      AIRPORT_ID,
      'EDDW',
      expect.any(Date),
    );
    expect(osmAirportData.pull).not.toHaveBeenCalled();
    expect(jobs.save).toHaveBeenCalledWith(
      expect.objectContaining({ kind: OsmPullKind.GroundDetail, attempt: 2 }),
    );
    expect(jobs.remove).toHaveBeenCalledWith(
      AIRPORT_ID,
      OsmPullKind.GroundDetail,
    );
  });

  it('waits a minute before the second read and two before the third', async () => {
    jest.useFakeTimers();
    osmAirportData.pull.mockRejectedValue(new OsmProviderUnavailableError());

    const running = handler('60').execute(command);

    await jest.advanceTimersByTimeAsync(59_999);
    expect(osmAirportData.pull).toHaveBeenCalledTimes(1);
    await jest.advanceTimersByTimeAsync(1);
    expect(osmAirportData.pull).toHaveBeenCalledTimes(2);

    await jest.advanceTimersByTimeAsync(119_999);
    expect(osmAirportData.pull).toHaveBeenCalledTimes(2);
    await jest.advanceTimersByTimeAsync(1);
    expect(osmAirportData.pull).toHaveBeenCalledTimes(3);

    await running;
  });
});
