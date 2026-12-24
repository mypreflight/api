export enum ClosureFacility {
  Airport = 'airport',
  Runway = 'runway',
  Taxiway = 'taxiway',
  Stand = 'stand',
  Apron = 'apron',
}

export enum ClosureExtent {
  /** All of it. */
  Whole = 'whole',
  /** Between two taxiways or runways, which a map can place. */
  Between = 'between',
  /** Some of it, told in a way a map can't place: "south of DP2". */
  Part = 'part',
}

export type Closure = {
  facility: ClosureFacility;
  name: string;
  extent: ClosureExtent;
  from: string | null;
  to: string | null;
  /** Closed to some traffic only: a wingspan, landings, non-scheduled flights. */
  isLimited: boolean;
  /** Closed only to wings wider than this, in metres; null when it isn't about wings. */
  maxWingspan: number | null;
};

export type NotamClosures = {
  closures: Closure[];
  /** False when the text closes something the rules could not read. */
  isUnderstood: boolean;
};
