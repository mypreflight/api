import { NotamRefreshWasRequestedEvent } from '../../../../../core/domain/events/dto/airport.event';
import { AirportNotamData } from '../../../model/airport-notam.model';
import { NotamFeedStep } from '../../../model/notam-feed.model';
import {
  ReplaceAirportNotamsCommand,
  ReplaceAirportNotamsHandler,
} from './replace-airport-notams.command';

const NOW = new Date('2026-12-23T12:00:00.000Z');
const NOTAMS = [{ notamId: 'A1001/26' } as AirportNotamData];

describe('ReplaceAirportNotamsHandler', () => {
  const notams = {
    filterLoadedFromFaa: jest.fn(),
    replaceForAirports: jest.fn(),
  };
  const airports = { findIdsByIcaoCodes: jest.fn() };
  const feed = { listProgress: jest.fn() };
  const eventEmitter = { emit: jest.fn() };
  const handler = new ReplaceAirportNotamsHandler(
    notams as never,
    airports as never,
    feed as never,
    eventEmitter as never,
  );
  const command = new ReplaceAirportNotamsCommand([
    { icaoCode: 'EDDF', notams: NOTAMS },
    { icaoCode: 'KBOS', notams: NOTAMS },
  ]);

  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: NOW });
    notams.filterLoadedFromFaa.mockResolvedValue(new Set(['boston']));
    airports.findIdsByIcaoCodes.mockResolvedValue(
      new Map([
        ['EDDF', 'frankfurt'],
        ['KBOS', 'boston'],
      ]),
    );
  });

  afterEach(() => jest.useRealTimers());

  it.each([
    ['only where the FAA is not followed', '11:50', ['frankfurt'], ['boston']],
    [
      'everywhere once the FAA went unread',
      '05:50',
      ['frankfurt', 'boston'],
      [],
    ],
  ])("stores a plan's NOTAMs %s", async (_, readAt, airportIds, followed) => {
    const completedAt = new Date(`2026-12-23T${readAt}:00.000Z`);
    feed.listProgress.mockResolvedValue([
      { step: NotamFeedStep.Changes, attemptedAt: completedAt, completedAt },
    ]);

    await handler.execute(command);

    expect(notams.replaceForAirports).toHaveBeenCalledWith(
      airportIds.map((airportId) => ({ airportId, notams: NOTAMS })),
    );
    expect(
      eventEmitter.emit.mock.calls.map(
        ([event]: [NotamRefreshWasRequestedEvent]) => event.payload.airportIds,
      ),
    ).toEqual(followed.length === 0 ? [] : [followed]);
  });
});
