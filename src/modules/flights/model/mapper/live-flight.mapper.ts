import { AdsbLatestPosition } from '../../../../core/provider/adsb/type/adsb.types';
import {
  LiveFlight,
  LiveFlightCandidate,
  LivePosition,
} from '../live-flight.model';
import { isLivePositionCurrent } from '../policy/live-position.policy';
import { trimCallsign } from './callsign.mapper';

/**
 * Puts each public flight at its callsign's latest report. A flight the
 * receiver hasn't heard recently, or heard only at 0°/0° (a simulator still
 * loading), stays off the map.
 */
export function toLiveFlights(
  candidates: LiveFlightCandidate[],
  positions: AdsbLatestPosition[],
  now: Date,
): LiveFlight[] {
  const byCallsign = new Map(
    positions.map((position) => [trimCallsign(position.callsign), position]),
  );

  return candidates.flatMap((candidate) => {
    const position = byCallsign.get(trimCallsign(candidate.callsign));

    if (position === undefined || isNullIsland(position)) {
      return [];
    }

    const ageSeconds = Math.max(
      0,
      Math.round((now.getTime() - position.receivedAt.getTime()) / 1000),
    );

    if (!isLivePositionCurrent(ageSeconds)) {
      return [];
    }

    return [
      {
        id: candidate.id,
        flightNumber: candidate.flightNumber,
        status: candidate.status,
        serviceType: candidate.serviceType,
        operator: candidate.operator,
        registration: candidate.registration,
        departure: candidate.departure,
        destination: candidate.destination,
        position: toLivePosition(position, ageSeconds),
      },
    ];
  });
}

function toLivePosition(
  position: AdsbLatestPosition,
  ageSeconds: number,
): LivePosition {
  return {
    ageSeconds,
    latitude: position.latitude,
    longitude: position.longitude,
    altitude: position.altitude ?? null,
    groundSpeed: position.groundSpeed ?? null,
    track: position.track ?? null,
    isOnGround: position.isOnGround ?? null,
  };
}

function isNullIsland(position: AdsbLatestPosition): boolean {
  return position.latitude === 0 && position.longitude === 0;
}
