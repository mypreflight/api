export enum GroundHandlingService {
  Boarding = 'boarding',
  Deboarding = 'deboarding',
}

export enum GroundHandlingState {
  Requested = 'requested',
  Performing = 'performing',
  Completed = 'completed',
  Bypassed = 'bypassed',
}

export type Count = {
  done: number;
  total: number;
};

export type HoldReading = Count & {
  hold: string;
  unit: string;
  trip: number | null;
  trips: number | null;
};

export type GroundHandlingReport = {
  state: GroundHandlingState;
  passengers: Count | null;
  bagsPercent: number | null;
  holds: HoldReading[];
};

export type ProgressAnchor = {
  done: number;
  at: Date;
};

export type PassengerProgress = Count & {
  anchor: ProgressAnchor | null;
};

export type HoldProgress = HoldReading & {
  anchor: ProgressAnchor | null;
};

export type GroundHandlingSnapshot = {
  flightId: string;
  service: GroundHandlingService;
  state: GroundHandlingState;
  startedAt: Date;
  lastSeenAt: Date;
  completedAt: Date | null;
  passengers: PassengerProgress | null;
  bagsPercent: number | null;
  holds: HoldProgress[];
};

export type GroundHandlingEstimate = {
  passengers: Date | null;
  holds: (Date | null)[];
  completion: Date | null;
};

const FINISHED: readonly GroundHandlingState[] = [
  GroundHandlingState.Completed,
  GroundHandlingState.Bypassed,
];

export class GroundHandling {
  private constructor(private state: GroundHandlingSnapshot) {}

  static start(
    flightId: string,
    service: GroundHandlingService,
    report: GroundHandlingReport,
    at: Date,
  ): GroundHandling {
    const handling = new GroundHandling({
      flightId,
      service,
      state: report.state,
      startedAt: at,
      lastSeenAt: at,
      completedAt: null,
      passengers: null,
      bagsPercent: null,
      holds: [],
    });

    handling.record(report, at);

    return handling;
  }

  static restore(snapshot: GroundHandlingSnapshot): GroundHandling {
    return new GroundHandling(snapshot);
  }

  snapshot(): GroundHandlingSnapshot {
    return this.state;
  }

  report(report: GroundHandlingReport, at: Date): void {
    if (
      FINISHED.includes(this.state.state) &&
      !FINISHED.includes(report.state)
    ) {
      this.state = {
        ...this.state,
        startedAt: at,
        completedAt: null,
        passengers: null,
        bagsPercent: null,
        holds: [],
      };
    }

    this.record(report, at);
  }

  estimate(): GroundHandlingEstimate {
    const { passengers, holds, lastSeenAt } = this.state;

    if (this.state.state !== GroundHandlingState.Performing) {
      return {
        passengers: null,
        holds: holds.map(() => null),
        completion: null,
      };
    }

    const passengersDoneAt =
      passengers === null ? null : estimateDoneAt(passengers, lastSeenAt);
    const holdsDoneAt = holds.map((hold) => estimateDoneAt(hold, lastSeenAt));

    return {
      passengers: passengersDoneAt,
      holds: holdsDoneAt,
      completion: this.completion(passengersDoneAt, holdsDoneAt),
    };
  }

  private completion(
    passengersDoneAt: Date | null,
    holdsDoneAt: (Date | null)[],
  ): Date | null {
    const tracks: { count: Count; doneAt: Date | null }[] = [
      ...(this.state.passengers === null
        ? []
        : [{ count: this.state.passengers, doneAt: passengersDoneAt }]),
      ...this.state.holds.map((hold, index) => ({
        count: hold,
        doneAt: holdsDoneAt[index],
      })),
    ];
    const unfinished = tracks.filter(({ count }) => remaining(count) > 0);

    if (unfinished.length === 0) {
      return null;
    }

    let latest: Date | null = null;

    for (const { doneAt } of unfinished) {
      if (doneAt === null) {
        return null;
      }

      if (latest === null || doneAt > latest) {
        latest = doneAt;
      }
    }

    return latest;
  }

  private record(report: GroundHandlingReport, at: Date): void {
    const reachedCompletion =
      report.state === GroundHandlingState.Completed &&
      this.state.completedAt === null;

    this.state = {
      ...this.state,
      state: report.state,
      lastSeenAt: at,
      completedAt: reachedCompletion ? at : this.state.completedAt,
      passengers:
        report.passengers === null
          ? this.state.passengers
          : {
              ...report.passengers,
              anchor: nextAnchor(
                this.state.passengers?.anchor ?? null,
                report.passengers.done,
                at,
              ),
            },
      bagsPercent: report.bagsPercent ?? this.state.bagsPercent,
      holds:
        report.holds.length === 0
          ? this.state.holds
          : report.holds.map((reading) => ({
              ...reading,
              anchor: nextAnchor(
                this.holdNamed(reading)?.anchor ?? null,
                reading.done,
                at,
              ),
            })),
    };
  }

  private holdNamed(reading: HoldReading): HoldProgress | undefined {
    return this.state.holds.find(
      (hold) => hold.hold === reading.hold && hold.unit === reading.unit,
    );
  }
}

function nextAnchor(
  anchor: ProgressAnchor | null,
  done: number,
  at: Date,
): ProgressAnchor | null {
  if (anchor !== null && done >= anchor.done) {
    return anchor;
  }

  return done > 0 ? { done, at } : null;
}

function remaining(count: Count): number {
  return Math.max(count.total - count.done, 0);
}

function estimateDoneAt(
  progress: Count & { anchor: ProgressAnchor | null },
  lastSeenAt: Date,
): Date | null {
  const left = remaining(progress);
  const { anchor } = progress;

  if (left === 0 || anchor === null) {
    return null;
  }

  const moved = progress.done - anchor.done;
  const elapsed = lastSeenAt.getTime() - anchor.at.getTime();

  if (moved <= 0 || elapsed <= 0) {
    return null;
  }

  return new Date(lastSeenAt.getTime() + (left * elapsed) / moved);
}
