import {
  AirportClosure,
  AirportPosition,
  GetAirportClosuresResponse,
  StoredNotam,
} from '../airport-notam.model';
import { ClosureFact, NotamFact, NotamFactKind } from '../notam-fact.model';
import {
  appliesAt,
  scheduleOf,
} from '../calculation/closure-times.calculation';
import { readNotamFacts } from './notam-facts.mapper';

type ReadClosures = Pick<
  GetAirportClosuresResponse,
  'closures' | 'unreadNotamIds'
>;

export function toAirportClosures(
  notams: StoredNotam[],
  at: Date,
  position: AirportPosition,
): ReadClosures {
  const readings = notams
    .toSorted(
      (one, other) =>
        one.dateEffective.getTime() - other.dateEffective.getTime() ||
        one.notamId.localeCompare(other.notamId),
    )
    .map((notam) => ({
      notam,
      ...readNotamFacts({
        text: notam.text,
        qcode: notam.qcode,
        issuedAt: notam.dateCreated,
      }),
    }));

  return {
    closures: readings.flatMap(({ notam, facts }) =>
      facts.filter(isClosure).map(
        (closure): AirportClosure => ({
          facility: closure.facility,
          name: closure.name,
          extent: closure.extent,
          from: closure.from,
          to: closure.to,
          isLimited: closure.isLimited,
          maxWingspan: closure.maxWingspan,
          notamId: notam.notamId,
          text: notam.text,
          isClosed: appliesAt(notam, at, position),
          validFrom: notam.dateEffective,
          validTo: notam.dateExpire,
          isEndEstimated: notam.isEndEstimated,
          schedule: scheduleOf(notam),
        }),
      ),
    ),
    unreadNotamIds: readings
      .filter(({ isUnderstood }) => !isUnderstood)
      .map(({ notam }) => notam.notamId),
  };
}

function isClosure(fact: NotamFact): fact is ClosureFact {
  return fact.kind === NotamFactKind.Closure;
}
