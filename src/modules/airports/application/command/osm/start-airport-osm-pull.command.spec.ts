import { OsmPullWasStartedEvent } from '../../../../../core/domain/events/dto/airport.event';
import {
  OsmPullJob,
  OsmPullKind,
  OsmPullStatus,
} from '../../../model/osm-pull.model';
import {
  StartAirportOsmPullCommand,
  StartAirportOsmPullHandler,
} from './start-airport-osm-pull.command';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';

const STARTER_ID = '721ab705-8608-4386-86b4-2f391a3655a7';

describe('StartAirportOsmPullHandler', () => {
  const command = new StartAirportOsmPullCommand(
    AIRPORT_ID,
    OsmPullKind.Infrastructure,
    STARTER_ID,
  );

  let jobs: { find: jest.Mock; save: jest.Mock };
  let eventEmitter: { emit: jest.Mock };
  let handler: StartAirportOsmPullHandler;

  function runningOrFailed(status: OsmPullJob['status']): OsmPullJob {
    return {
      airportId: AIRPORT_ID,
      kind: OsmPullKind.Infrastructure,
      status,
      startedAt: new Date('2026-12-17T12:15:00Z'),
      attempt: 1,
      failure: null,
    };
  }

  beforeEach(() => {
    const airports = {
      findById: jest.fn().mockResolvedValue({ icaoCode: 'EDDW' }),
    };
    jobs = { find: jest.fn(), save: jest.fn() };
    eventEmitter = { emit: jest.fn() };
    handler = new StartAirportOsmPullHandler(
      airports as never,
      jobs as never,
      eventEmitter as never,
    );
  });

  it('records a running pull and starts it in the background', async () => {
    jobs.find.mockResolvedValue(null);

    await handler.execute(command);

    expect(jobs.save).toHaveBeenCalledWith(
      expect.objectContaining({
        airportId: AIRPORT_ID,
        status: OsmPullStatus.Pulling,
        attempt: 1,
        failure: null,
      }),
    );
    expect(eventEmitter.emit).toHaveBeenCalledWith(
      expect.any(OsmPullWasStartedEvent),
    );
    expect(eventEmitter.emit.mock.calls[0][0].payload).toEqual(
      expect.objectContaining({
        airportId: AIRPORT_ID,
        icaoCode: 'EDDW',
        startedById: STARTER_ID,
      }),
    );
  });

  it('joins a pull that is already running instead of reading twice', async () => {
    jobs.find.mockResolvedValue(runningOrFailed(OsmPullStatus.Pulling));

    await handler.execute(command);

    expect(jobs.save).not.toHaveBeenCalled();
    expect(eventEmitter.emit).not.toHaveBeenCalled();
  });

  it('starts again after a pull that failed', async () => {
    jobs.find.mockResolvedValue(runningOrFailed(OsmPullStatus.Failed));

    await handler.execute(command);

    expect(jobs.save).toHaveBeenCalledTimes(1);
    expect(eventEmitter.emit).toHaveBeenCalledTimes(1);
  });

  it('keeps the ground detail apart from a running pull of the records', async () => {
    jobs.find.mockImplementation((_: string, kind: OsmPullKind) =>
      Promise.resolve(
        kind === OsmPullKind.Infrastructure
          ? runningOrFailed(OsmPullStatus.Pulling)
          : null,
      ),
    );

    await handler.execute(
      new StartAirportOsmPullCommand(
        AIRPORT_ID,
        OsmPullKind.GroundDetail,
        STARTER_ID,
      ),
    );

    expect(jobs.save).toHaveBeenCalledWith(
      expect.objectContaining({ kind: OsmPullKind.GroundDetail }),
    );
    expect(eventEmitter.emit.mock.calls[0][0].payload).toEqual(
      expect.objectContaining({ kind: OsmPullKind.GroundDetail }),
    );
  });
});
