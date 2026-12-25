import { AerodromeType } from './airport.model';

export enum NotamSource {
  SimBrief = 'simbrief',
  Faa = 'faa',
}

/** A US airport has most of its NOTAMs as an international and a domestic one. */
export enum NotamClassification {
  International = 'international',
  Domestic = 'domestic',
  /** Issued by the FAA's Flight Data Center: US procedures and restrictions. */
  Fdc = 'fdc',
}

export enum NotamFeedStep {
  Changes = 'changes',
  International = 'international',
  Domestic = 'domestic',
  Fdc = 'fdc',
}

export type NotamFeedProgress = {
  step: NotamFeedStep;
  attemptedAt: Date;
  completedAt: Date | null;
  /** Changes only: the latest update read. */
  readUpTo: Date | null;
  /** Changes only: when some changes were last missed, so all has to be loaded again. */
  missedAt: Date | null;
};

export type NotamChangesWindow = {
  since: Date;
  /** Some changes before it were never read. */
  hasMissed: boolean;
};

/** The FAA allows one read every 3 minutes, whoever makes it. */
export const FAA_READ_JOB = 'faa-notam-read';

/** Five seconds over, because a job's lease ends that much early. */
export const FAA_READ_SPACING_SECONDS = 185;

/** One read of the FAA: a step of the feed, or one airport a flight needs. */
export enum NotamPull {
  Changes = 'changes',
  International = 'international',
  Domestic = 'domestic',
  Fdc = 'fdc',
  Airport = 'airport',
}

/**
 * Kinds of airport whose NOTAMs are read only while a flight uses them: there
 * are many, and hardly any is flown to on a given day.
 */
export const NOTAMS_ONLY_FOR_FLIGHTS: AerodromeType[] = [
  AerodromeType.Local,
  AerodromeType.Business,
];

/** An airport the FAA can be asked about; some of ours carry a local code. */
export const ICAO_CODE = /^[A-Z]{4}$/;

/**
 * A NOTAM with an estimated end stays in force until it is cancelled. The FAA
 * still lists some from years ago, so one is given up a week after its estimate.
 */
export const ESTIMATED_END_GRACE_DAYS = 7;

export type NotamKey = {
  airportId: string;
  notamId: string;
};
