import { FaaNotam } from '../../../../../core/provider/oceanic-tracks/type/oceanic-tracks.types';
import {
  NotamFeedProgress,
  NotamFeedStep,
} from '../../../model/notam-feed.model';
import { ReadNotamChangesCommand } from './read-notam-changes.command';
import { RefreshNotamsHandler } from './refresh-notams.command';

const NOW = new Date('2026-12-23T12:00:00.000Z');

const NOTAM: FaaNotam = {
  location: 'KBOS',
  number: 'A5503/26',
  classification: 'international',
  type: 'new',
  qcode: 'QMXLC',
  issuedAt: '2026-12-23T11:50:00.000Z',
  updatedAt: '2026-12-23T11:50:00.000Z',
  validFrom: '2026-12-23T11:50:00.000Z',
  validTo: null,
  isEndEstimated: false,
  schedule: null,
  text: 'TWY M CLSD',
  message: 'A5503/26 NOTAMN',
};

const RECENT: NotamFeedProgress = {
  step: NotamFeedStep.Changes,
  attemptedAt: new Date('2026-12-23T11:55:00.000Z'),
  completedAt: new Date('2026-12-23T11:55:00.000Z'),
  readUpTo: new Date('2026-12-23T11:54:00.000Z'),
  missedAt: null,
};

describe('RefreshNotamsHandler', () => {
  const client = { listAllNotams: jest.fn() };
  const airports = { listIdsByIcaoCode: jest.fn() };
  const notams = { replaceClassification: jest.fn() };
  const feed = {
    listProgress: jest.fn(),
    findWaitingAirport: jest.fn(),
    recordAttempt: jest.fn(),
    recordLoad: jest.fn(),
  };
  const commandBus = { execute: jest.fn() };
  const scheduledJobs = { runExclusively: jest.fn() };
  const handler = new RefreshNotamsHandler(
    client as never,
    airports as never,
    notams as never,
    feed as never,
    commandBus as never,
    scheduledJobs as never,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: NOW });
    airports.listIdsByIcaoCode.mockResolvedValue(
      new Map([
        ['EDDF', 'frankfurt'],
        ['KBOS', 'boston'],
      ]),
    );
    feed.findWaitingAirport.mockResolvedValue(null);
    scheduledJobs.runExclusively.mockImplementation(
      (_job: string, _seconds: number, run: () => Promise<void>) => run(),
    );
  });

  afterEach(() => jest.useRealTimers());

  it('reads the changes when they are due', async () => {
    feed.listProgress.mockResolvedValue([]);

    await handler.execute();

    expect(commandBus.execute).toHaveBeenCalledWith(
      new ReadNotamChangesCommand(),
    );
  });

  it('leaves the FAA alone while nothing is due', async () => {
    const loaded = { ...RECENT, attemptedAt: NOW, completedAt: NOW };
    feed.listProgress.mockResolvedValue([
      RECENT,
      { ...loaded, step: NotamFeedStep.International },
      { ...loaded, step: NotamFeedStep.Domestic },
      { ...loaded, step: NotamFeedStep.Fdc },
    ]);

    await handler.execute();

    expect(scheduledJobs.runExclusively).not.toHaveBeenCalled();
  });

  it('waits its turn when the FAA was read less than 3 minutes ago', async () => {
    feed.listProgress.mockResolvedValue([]);
    scheduledJobs.runExclusively.mockResolvedValue(undefined);

    await handler.execute();

    expect(commandBus.execute).not.toHaveBeenCalled();
  });

  it('loads a class for every airport, those without NOTAMs included', async () => {
    feed.listProgress.mockResolvedValue([RECENT]);
    client.listAllNotams.mockResolvedValue({ notams: [NOTAM] });

    await handler.execute();

    expect(notams.replaceClassification).toHaveBeenCalledWith(
      'international',
      ['frankfurt', 'boston'],
      [expect.objectContaining({ airportId: 'boston' })],
      NOW,
    );
    expect(feed.recordLoad).toHaveBeenCalledWith(
      'international',
      NOW,
      new Date('2026-12-23T11:30:00.000Z'),
    );
  });

  it('loads an airport a flight needs by itself', async () => {
    const loaded = { ...RECENT, attemptedAt: NOW, completedAt: NOW };
    feed.listProgress.mockResolvedValue([
      RECENT,
      { ...loaded, step: NotamFeedStep.International },
      { ...loaded, step: NotamFeedStep.Domestic },
      { ...loaded, step: NotamFeedStep.Fdc },
    ]);
    feed.findWaitingAirport.mockResolvedValue('warsaw');

    await handler.execute();

    expect(commandBus.execute).toHaveBeenCalledWith(
      expect.objectContaining({ airportId: 'warsaw' }),
    );
  });
});
