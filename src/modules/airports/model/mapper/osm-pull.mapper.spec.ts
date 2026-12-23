import {
  AerodromeNotFoundError,
  AirportDataTooLargeError,
  OsmProviderUnavailableError,
} from '../../../../core/provider/osm/error/osm.error';
import {
  OsmPullFailureReason,
  OsmPullJob,
  OsmPullKind,
  OsmPullStatus,
} from '../osm-pull.model';
import { toAirportOsmPullState, toOsmPullFailure } from './osm-pull.mapper';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';
const STARTED_AT = new Date('2026-12-17T12:15:00Z');

const UNAVAILABLE = {
  reason: OsmPullFailureReason.Unavailable,
  message: 'OpenStreetMap airport data is unavailable.',
};

function job(overrides: Partial<OsmPullJob> = {}): OsmPullJob {
  return {
    airportId: AIRPORT_ID,
    kind: OsmPullKind.Infrastructure,
    status: OsmPullStatus.Pulling,
    startedAt: STARTED_AT,
    attempt: 1,
    failure: null,
    ...overrides,
  };
}

describe('toOsmPullFailure', () => {
  it('names an aerodrome OpenStreetMap does not hold', () => {
    expect(toOsmPullFailure(new AerodromeNotFoundError('CYYT'))).toEqual({
      reason: OsmPullFailureReason.AerodromeNotFound,
      message: 'OpenStreetMap holds no aerodrome for ICAO code CYYT.',
    });
  });

  it('names data too large to return', () => {
    expect(toOsmPullFailure(new AirportDataTooLargeError('EDDF')).reason).toBe(
      OsmPullFailureReason.TooLarge,
    );
  });

  it.each([
    ['the provider being unavailable', new OsmProviderUnavailableError()],
    ['anything unexpected', new Error('connect ECONNRESET')],
  ])('reports %s as OpenStreetMap being unavailable', (_, error) => {
    expect(toOsmPullFailure(error)).toEqual(UNAVAILABLE);
  });
});

describe('toAirportOsmPullState', () => {
  const now = new Date(STARTED_AT.getTime() + 42_500);

  it('is idle with no job', () => {
    expect(toAirportOsmPullState(AIRPORT_ID, null, true, now)).toEqual({
      airportId: AIRPORT_ID,
      status: OsmPullStatus.Idle,
      held: true,
      elapsedSeconds: null,
      attempt: null,
      failure: null,
    });
  });

  it('counts whole seconds since a running pull started, and keeps the failure it reads again after', () => {
    const state = toAirportOsmPullState(
      AIRPORT_ID,
      job({ attempt: 2, failure: UNAVAILABLE }),
      false,
      now,
    );

    expect(state).toEqual({
      airportId: AIRPORT_ID,
      status: OsmPullStatus.Pulling,
      held: false,
      elapsedSeconds: 42,
      attempt: 2,
      failure: UNAVAILABLE,
    });
  });

  it('never counts negative seconds when the clock reads before the start', () => {
    const before = new Date(STARTED_AT.getTime() - 1000);

    expect(
      toAirportOsmPullState(AIRPORT_ID, job(), false, before).elapsedSeconds,
    ).toBe(0);
  });

  it('counts no seconds for a failed pull', () => {
    const state = toAirportOsmPullState(
      AIRPORT_ID,
      job({ status: OsmPullStatus.Failed, attempt: 3, failure: UNAVAILABLE }),
      true,
      now,
    );

    expect(state.elapsedSeconds).toBeNull();
    expect(state.attempt).toBe(3);
    expect(state.failure).toEqual(UNAVAILABLE);
  });
});
