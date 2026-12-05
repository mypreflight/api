import { GroundHandling } from './ground-handling.aggregate';
import {
  GroundHandlingReport,
  GroundHandlingService,
  GroundHandlingState,
} from '../ground-handling.model';

const FLIGHT_ID = '05986dd3-ff01-4112-ad35-ecd85db05c77';

function at(seconds: number): Date {
  return new Date(Date.UTC(2026, 11, 3, 10, 0, seconds));
}

function performing(
  passengers: { done: number; total: number } | null,
  holds: GroundHandlingReport['holds'] = [],
): GroundHandlingReport {
  return {
    state: GroundHandlingState.Performing,
    passengers,
    bagsPercent: null,
    holds,
  };
}

function frontHold(done: number, total = 20) {
  return {
    hold: 'front',
    unit: 'ULDs',
    done,
    total,
    trip: 1,
    trips: 5,
  };
}

function boarding(report: GroundHandlingReport, seconds = 0): GroundHandling {
  return GroundHandling.start(
    FLIGHT_ID,
    GroundHandlingService.Boarding,
    report,
    at(seconds),
  );
}

describe('GroundHandling', () => {
  it('starts with the time of its first report', () => {
    const handling = boarding(
      {
        state: GroundHandlingState.Requested,
        passengers: null,
        bagsPercent: null,
        holds: [],
      },
      5,
    );

    expect(handling.snapshot()).toMatchObject({
      state: GroundHandlingState.Requested,
      startedAt: at(5),
      lastSeenAt: at(5),
      completedAt: null,
      passengers: null,
      holds: [],
    });
  });

  it('estimates nothing before the passengers have moved', () => {
    const handling = boarding(performing({ done: 0, total: 180 }));
    handling.report(performing({ done: 10, total: 180 }), at(30));

    expect(handling.estimate()).toEqual({
      passengers: null,
      holds: [],
      completion: null,
    });
  });

  it('estimates the passengers from their pace since they started moving', () => {
    const handling = boarding(performing({ done: 0, total: 180 }));
    handling.report(performing({ done: 10, total: 180 }), at(30));
    handling.report(performing({ done: 40, total: 180 }), at(90));

    expect(handling.estimate().passengers).toEqual(at(90 + 140 * 2));
  });

  it('keeps the pace when GSX revises the total', () => {
    const handling = boarding(performing({ done: 10, total: 180 }));
    handling.report(performing({ done: 40, total: 186 }), at(60));

    expect(handling.estimate().passengers).toEqual(at(60 + 146 * 2));
  });

  it('starts the pace again when the count goes back', () => {
    const handling = boarding(performing({ done: 50, total: 180 }));
    handling.report(performing({ done: 5, total: 180 }), at(60));
    handling.report(performing({ done: 15, total: 180 }), at(80));

    expect(handling.snapshot().passengers?.anchor).toEqual({
      done: 5,
      at: at(60),
    });
    expect(handling.estimate().passengers).toEqual(at(80 + 165 * 2));
  });

  it('finishes with the slowest of the passengers and the holds', () => {
    const handling = boarding(
      performing({ done: 10, total: 100 }, [frontHold(2)]),
    );
    handling.report(
      performing({ done: 40, total: 100 }, [frontHold(4)]),
      at(60),
    );

    const estimate = handling.estimate();

    expect(estimate.passengers).toEqual(at(60 + 60 * 2));
    expect(estimate.holds).toEqual([at(60 + 16 * 30)]);
    expect(estimate.completion).toEqual(at(60 + 16 * 30));
  });

  it('waits for every unfinished track before estimating the finish', () => {
    const handling = boarding(
      performing({ done: 10, total: 100 }, [frontHold(0)]),
    );
    handling.report(
      performing({ done: 40, total: 100 }, [frontHold(0)]),
      at(60),
    );

    expect(handling.estimate().completion).toBeNull();
  });

  it('leaves the finish open when every count is full but GSX is still working', () => {
    const handling = boarding(
      performing({ done: 1, total: 1 }, [frontHold(16, 20)]),
    );
    handling.report(
      performing({ done: 1, total: 1 }, [frontHold(20, 20)]),
      at(60),
    );

    expect(handling.estimate()).toEqual({
      passengers: null,
      holds: [null],
      completion: null,
    });
  });

  it('keeps the last counts when the completed report carries none', () => {
    const handling = boarding(
      performing({ done: 179, total: 180 }, [frontHold(20, 20)]),
    );
    handling.report(
      {
        state: GroundHandlingState.Completed,
        passengers: null,
        bagsPercent: null,
        holds: [],
      },
      at(30),
    );

    expect(handling.snapshot()).toMatchObject({
      state: GroundHandlingState.Completed,
      completedAt: at(30),
      passengers: { done: 179, total: 180 },
      holds: [{ hold: 'front', done: 20, total: 20 }],
    });
    expect(handling.estimate()).toEqual({
      passengers: null,
      holds: [null],
      completion: null,
    });
  });

  it('keeps the first completion time', () => {
    const handling = boarding(performing({ done: 180, total: 180 }));
    const completed: GroundHandlingReport = {
      state: GroundHandlingState.Completed,
      passengers: null,
      bagsPercent: null,
      holds: [],
    };
    handling.report(completed, at(10));
    handling.report(completed, at(40));

    expect(handling.snapshot().completedAt).toEqual(at(10));
    expect(handling.snapshot().lastSeenAt).toEqual(at(40));
  });

  it('starts over when GSX runs the service again after it finished', () => {
    const handling = boarding(performing({ done: 180, total: 180 }));
    handling.report(
      {
        state: GroundHandlingState.Bypassed,
        passengers: null,
        bagsPercent: 100,
        holds: [],
      },
      at(10),
    );
    handling.report(
      {
        state: GroundHandlingState.Requested,
        passengers: null,
        bagsPercent: null,
        holds: [],
      },
      at(600),
    );

    expect(handling.snapshot()).toMatchObject({
      state: GroundHandlingState.Requested,
      startedAt: at(600),
      completedAt: null,
      passengers: null,
      bagsPercent: null,
      holds: [],
    });
  });

  it('matches holds by name and unit between reports', () => {
    const handling = boarding(
      performing(null, [frontHold(2), { ...frontHold(3), hold: 'rear' }]),
    );
    handling.report(
      performing(null, [{ ...frontHold(9), hold: 'rear' }, frontHold(4)]),
      at(60),
    );

    expect(handling.snapshot().holds.map((hold) => hold.anchor)).toEqual([
      { done: 3, at: at(0) },
      { done: 2, at: at(0) },
    ]);
  });
});
