import type {
  ProfileSamples,
  ProfileTouchdown,
} from '../../../../src/modules/flights/model/profile-recording.model';
import type {
  FlownProfile,
  ProfileState,
  TouchdownState,
} from './profile-flight';

export type RecordedChunk = {
  startedAt: Date;
  receivedAt: Date;
  samples: ProfileSamples;
  touchdowns: ProfileTouchdown[];
};

const RECORDING_CEILING_FT = 5_000;
const FAST_BELOW_FT = 200;
const FAST_ABOVE_KT = 40;
const FAST_INTERVAL_MS = 100;
const SLOW_INTERVAL_MS = 1_000;
const CHUNK_SPAN_MS = 30_000;
const CHUNK_MAX_SAMPLES = 300;
const DELIVERY_DELAY_MS = 1_200;

function isRolling(state: ProfileState): boolean {
  return state.onGround && state.groundSpeed > FAST_ABOVE_KT;
}

function isRecorded(state: ProfileState): boolean {
  return (
    state.onRunway ||
    isRolling(state) ||
    (!state.onGround && state.height < RECORDING_CEILING_FT)
  );
}

function intervalMs(state: ProfileState): number {
  const low = !state.onGround && state.height < FAST_BELOW_FT;
  const fast = isRolling(state);

  return low || fast ? FAST_INTERVAL_MS : SLOW_INTERVAL_MS;
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}

function toChunk(
  states: ProfileState[],
  touchdowns: TouchdownState[],
): RecordedChunk {
  const startedAt = states[0].at;
  const endedAt = states[states.length - 1].at;

  return {
    startedAt: new Date(startedAt),
    receivedAt: new Date(endedAt + DELIVERY_DELAY_MS),
    samples: {
      offsetMs: states.map((state) => Math.round(state.at - startedAt)),
      latitude: states.map((state) => round(state.latitude, 6)),
      longitude: states.map((state) => round(state.longitude, 6)),
      altitude: states.map((state) => round(state.altitude, 1)),
      onGround: states.map((state) => state.onGround),
      height: states.map((state) => round(state.height, 1)),
      groundElevation: states.map((state) => round(state.groundElevation, 1)),
      groundSpeed: states.map((state) => round(state.groundSpeed, 1)),
      indicatedAirspeed: states.map((state) =>
        round(state.indicatedAirspeed, 1),
      ),
      verticalSpeed: states.map((state) => round(state.verticalSpeed, 1)),
      pitch: states.map((state) => round(state.pitch, 2)),
      bank: states.map((state) => round(state.bank, 2)),
      heading: states.map((state) => round(state.heading, 2)),
      gForce: states.map((state) => round(state.gForce, 3)),
      gearDown: states.map((state) => state.gearDown),
      flapsHandle: states.map((state) => state.flapsHandle),
      onRunway: states.map((state) => state.onRunway),
      slewActive: states.map(() => false),
      simulationRate: states.map(() => 1),
    },
    touchdowns: touchdowns
      .filter(
        (touchdown) => touchdown.at >= startedAt && touchdown.at <= endedAt,
      )
      .map((touchdown) => ({
        offsetMs: Math.round(touchdown.at - startedAt),
        verticalSpeed: round(touchdown.verticalSpeed, 1),
        pitch: round(touchdown.pitch, 2),
        bank: round(touchdown.bank, 2),
        heading: round(touchdown.heading, 2),
        latitude: round(touchdown.latitude, 6),
        longitude: round(touchdown.longitude, 6),
      })),
  };
}

export function recordAsTransponder(flown: FlownProfile): RecordedChunk[] {
  const chunks: RecordedChunk[] = [];
  let pending: ProfileState[] = [];
  let lastKeptAt = Number.NEGATIVE_INFINITY;

  const flush = (): void => {
    if (pending.length > 0) {
      chunks.push(toChunk(pending, flown.touchdowns));
    }

    pending = [];
  };

  for (const state of flown.states) {
    if (!isRecorded(state)) {
      flush();
      lastKeptAt = Number.NEGATIVE_INFINITY;

      continue;
    }

    if (state.at - lastKeptAt < intervalMs(state) - 1) {
      continue;
    }

    if (
      pending.length >= CHUNK_MAX_SAMPLES ||
      (pending.length > 0 && state.at - pending[0].at >= CHUNK_SPAN_MS)
    ) {
      flush();
    }

    pending.push(state);
    lastKeptAt = state.at;
  }

  flush();

  return chunks;
}
