import {
  NotamFeedProgress,
  NotamFeedStep,
  NotamPull,
} from '../notam-feed.model';
import {
  changesToReplayAfter,
  changesWindow,
  nextNotamPull,
  notamsCheckedAt,
} from './notam-feed.calculation';

const NOW = new Date('2026-12-23T12:00:00.000Z');

function ago(minutes: number): Date {
  return new Date(NOW.getTime() - minutes * 60_000);
}

function done(
  step: NotamFeedStep,
  minutes: number,
  overrides: Partial<NotamFeedProgress> = {},
): NotamFeedProgress {
  return {
    step,
    attemptedAt: ago(minutes),
    completedAt: ago(minutes),
    readUpTo: null,
    missedAt: null,
    ...overrides,
  };
}

const LOADED = [
  done(NotamFeedStep.International, 600),
  done(NotamFeedStep.Domestic, 590),
  done(NotamFeedStep.Fdc, 580),
];

describe('nextNotamPull', () => {
  it('starts with the changes, then loads each class before an airport that waits', () => {
    const progress: NotamFeedProgress[] = [];
    const pulls: (NotamPull | null)[] = [];

    for (let minute = 0; minute <= 30; minute += 5) {
      const now = new Date(NOW.getTime() + minute * 60_000);
      const pull = nextNotamPull(progress, true, now);
      pulls.push(pull);

      const step = (pull ?? NotamPull.Airport) as unknown as NotamFeedStep;
      const known = progress.findIndex((entry) => entry.step === step);
      const entry = {
        ...done(step, 0),
        attemptedAt: now,
        completedAt: now,
        missedAt: step === NotamFeedStep.Changes ? NOW : null,
      };
      progress.splice(known === -1 ? progress.length : known, 1, entry);
    }

    expect(pulls).toEqual([
      NotamPull.Changes,
      NotamPull.International,
      NotamPull.Changes,
      NotamPull.Airport,
      NotamPull.Changes,
      NotamPull.Airport,
      NotamPull.Changes,
    ]);
  });

  it.each([
    ['an airport that waits', LOADED, true, NotamPull.Airport],
    ['nothing when nothing is due', LOADED, false, null],
    [
      'a class last loaded a day ago',
      [done(NotamFeedStep.International, 24 * 60), ...LOADED.slice(1)],
      false,
      NotamPull.International,
    ],
    [
      'an airport that waits before a class last loaded a day ago',
      [done(NotamFeedStep.International, 24 * 60), ...LOADED.slice(1)],
      true,
      NotamPull.Airport,
    ],
    [
      'the next one while a class that failed waits to be tried again',
      [
        done(NotamFeedStep.International, 5, { completedAt: null }),
        done(NotamFeedStep.Domestic, 24 * 60),
      ],
      true,
      NotamPull.Domestic,
    ],
  ])('reads %s', (_, loads, isAirportWaiting, expected) => {
    const progress = [done(NotamFeedStep.Changes, 5), ...loads];

    expect(nextNotamPull(progress, isAirportWaiting, NOW)).toBe(expected);
  });

  it('loads everything again after changes were missed', () => {
    const changes = done(NotamFeedStep.Changes, 5, { missedAt: ago(5) });

    expect(nextNotamPull([changes, ...LOADED], false, NOW)).toBe(
      NotamPull.International,
    );
  });
});

describe('changesWindow', () => {
  it('reads the last minutes again, which the FAA may have filled in late', () => {
    const changes = done(NotamFeedStep.Changes, 10, { readUpTo: ago(12) });

    expect(changesWindow([changes], NOW)).toEqual({
      since: ago(22),
      hasMissed: false,
    });
  });

  it.each([
    ['never read before', []],
    [
      'last read too long ago',
      [done(NotamFeedStep.Changes, 300, { readUpTo: ago(300) })],
    ],
  ])(
    'reads what it can and tells that some were missed when %s',
    (_, known) => {
      expect(changesWindow(known, NOW)).toEqual({
        since: ago(170),
        hasMissed: true,
      });
    },
  );
});

describe('changesToReplayAfter', () => {
  it('reads the last half hour again after a load', () => {
    expect(changesToReplayAfter(NOW)).toEqual(ago(30));
  });
});

describe('notamsCheckedAt', () => {
  it.each([
    [[done(NotamFeedStep.Changes, 359)], ago(359)],
    [[done(NotamFeedStep.Changes, 360)], null],
    [[], null],
  ])('tells when the FAA was last followed', (progress, expected) => {
    expect(notamsCheckedAt(progress, NOW)).toEqual(expected);
  });
});
