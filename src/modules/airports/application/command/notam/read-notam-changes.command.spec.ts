import { FaaNotam } from '../../../../../core/provider/oceanic-tracks/type/oceanic-tracks.types';
import {
  NotamFeedProgress,
  NotamFeedStep,
} from '../../../model/notam-feed.model';
import { ReadNotamChangesHandler } from './read-notam-changes.command';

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

describe('ReadNotamChangesHandler', () => {
  const client = { listNotamChanges: jest.fn() };
  const notams = { applyChanges: jest.fn(), forgetUnfollowed: jest.fn() };
  const feed = {
    listFollowedAirports: jest.fn(),
    listProgress: jest.fn(),
    recordAttempt: jest.fn(),
    recordChanges: jest.fn(),
  };
  const handler = new ReadNotamChangesHandler(
    client as never,
    notams as never,
    feed as never,
  );

  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: NOW });
    feed.listFollowedAirports.mockResolvedValue(
      new Map([
        ['EDDF', 'frankfurt'],
        ['KBOS', 'boston'],
      ]),
    );
  });

  afterEach(() => jest.useRealTimers());

  it('applies the changes, then moves on to where they end', async () => {
    feed.listProgress.mockResolvedValue([RECENT]);
    client.listNotamChanges.mockResolvedValue({
      readUpTo: '2026-12-23T11:59:00.000Z',
      notams: [NOTAM, { ...NOTAM, location: 'SBGR' }],
      ended: [
        { location: 'EDDF', number: 'A6428/26' },
        { location: 'SBGR', number: 'A0001/26' },
      ],
    });

    await handler.execute();

    expect(client.listNotamChanges).toHaveBeenCalledWith(
      new Date('2026-12-23T11:44:00.000Z'),
      ['EDDF', 'KBOS'],
    );
    expect(notams.applyChanges).toHaveBeenCalledWith(
      [expect.objectContaining({ airportId: 'boston', notamId: 'A5503/26' })],
      [{ airportId: 'frankfurt', notamId: 'A6428/26' }],
    );
    expect(feed.recordChanges).toHaveBeenCalledWith(
      NOW,
      new Date('2026-12-23T11:59:00.000Z'),
      false,
    );
  });

  it('forgets the airports no longer followed before it reads', async () => {
    feed.listProgress.mockResolvedValue([RECENT]);
    client.listNotamChanges.mockRejectedValue(new Error('down'));

    await expect(handler.execute()).rejects.toThrow('down');

    expect(notams.forgetUnfollowed).toHaveBeenCalledWith([
      'frankfurt',
      'boston',
    ]);
  });

  it.each(['the FAA', 'the database'])(
    'reads the same changes again after %s failed',
    async (failing) => {
      feed.listProgress.mockResolvedValue([]);
      client.listNotamChanges.mockResolvedValue({
        readUpTo: NOW.toISOString(),
        notams: [],
        ended: [],
      });
      const broken =
        failing === 'the FAA' ? client.listNotamChanges : notams.applyChanges;
      broken.mockRejectedValue(new Error('down'));

      await expect(handler.execute()).rejects.toThrow('down');

      expect(feed.recordAttempt).toHaveBeenCalledWith('changes', NOW);
      expect(feed.recordChanges).not.toHaveBeenCalled();
    },
  );
});
