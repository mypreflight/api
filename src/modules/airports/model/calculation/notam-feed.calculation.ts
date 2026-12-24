import { HOUR_MS, MINUTE_MS } from '../../../../core/utils/date';
import {
  NotamChangesWindow,
  NotamFeedProgress,
  NotamFeedStep,
  NotamPull,
} from '../notam-feed.model';

/** Half a minute short of ten, so a tick that starts early still counts. */
const CHANGES_EVERY_MS = 9.5 * MINUTE_MS;

/** Only a full load finds a NOTAM whose end the changes missed. */
const LOADED_FOR_MS = 24 * HOUR_MS;

const RETRY_LOAD_AFTER_MS = 30 * MINUTE_MS;

/** The FAA stamps updates to the minute and publishes some of them late. */
const CHANGES_OVERLAP_MS = 10 * MINUTE_MS;

/** The provider answers at most the last 3 hours. */
const CHANGES_REACH_MS = 170 * MINUTE_MS;

/** A download may be a little older than the changes already applied. */
const LOAD_AGE_MS = 30 * MINUTE_MS;

const STALE_AFTER_MS = 6 * HOUR_MS;

const LOADS = [
  { step: NotamFeedStep.International, pull: NotamPull.International },
  { step: NotamFeedStep.Domestic, pull: NotamPull.Domestic },
  { step: NotamFeedStep.Fdc, pull: NotamPull.Fdc },
] as const;

/**
 * What the next read of the FAA is for, or null when nothing is due. An airport
 * that waits goes before a class last loaded a day ago, but not before the
 * first load, which brings every airport at once.
 */
export function nextNotamPull(
  progress: NotamFeedProgress[],
  isAirportWaiting: boolean,
  now: Date,
): NotamPull | null {
  const changes = progressOf(progress, NotamFeedStep.Changes);

  if (isOlderThan(changes?.attemptedAt ?? null, CHANGES_EVERY_MS, now)) {
    return NotamPull.Changes;
  }

  const isFirstLoadDone =
    (progressOf(progress, NotamFeedStep.International)?.completedAt ?? null) !==
    null;

  if (isAirportWaiting && isFirstLoadDone) {
    return NotamPull.Airport;
  }

  const load = LOADS.find(({ step }) => {
    const known = progressOf(progress, step);
    const missedAt = changes?.missedAt ?? null;
    const isBehind =
      isOlderThan(known?.completedAt ?? null, LOADED_FOR_MS, now) ||
      (missedAt !== null &&
        (known?.completedAt?.getTime() ?? 0) < missedAt.getTime());

    return (
      isBehind &&
      isOlderThan(known?.attemptedAt ?? null, RETRY_LOAD_AFTER_MS, now)
    );
  });

  if (load !== undefined) {
    return load.pull;
  }

  return isAirportWaiting ? NotamPull.Airport : null;
}

export function changesWindow(
  progress: NotamFeedProgress[],
  now: Date,
): NotamChangesWindow {
  const earliest = now.getTime() - CHANGES_REACH_MS;
  const readUpTo =
    progressOf(progress, NotamFeedStep.Changes)?.readUpTo ?? null;
  const wanted =
    readUpTo === null ? 0 : readUpTo.getTime() - CHANGES_OVERLAP_MS;

  return {
    since: new Date(Math.max(wanted, earliest)),
    hasMissed: wanted < earliest,
  };
}

/** Changes since then are read again after a load, in case it was the older. */
export function changesToReplayAfter(loadedAt: Date): Date {
  return new Date(loadedAt.getTime() - LOAD_AGE_MS);
}

/** When the FAA was last followed, or null while it hasn't been for hours. */
export function notamsCheckedAt(
  progress: NotamFeedProgress[],
  now: Date,
): Date | null {
  const completedAt =
    progressOf(progress, NotamFeedStep.Changes)?.completedAt ?? null;

  return isOlderThan(completedAt, STALE_AFTER_MS, now) ? null : completedAt;
}

function progressOf(
  progress: NotamFeedProgress[],
  step: NotamFeedStep,
): NotamFeedProgress | undefined {
  return progress.find((known) => known.step === step);
}

function isOlderThan(time: Date | null, age: number, now: Date): boolean {
  return time === null || now.getTime() - time.getTime() >= age;
}
