import {
  headingOnRunway,
  pointOnRunway,
  RunwayEnds,
  RunwayFrame,
  runwayFrame,
} from './runway-frame';

// A takeoff and a landing flown at 100 ms steps, as a simulator would show
// them, so the seeded profile recording looks like one a pilot flew. The
// figures are typical of a heavy twin-aisle jet in published performance
// and line-flying material: a roll of about 2,000 m to a 164 kt liftoff,
// rotation at about 3° a second, 2,300 fpm initial climb at V2 + 10, a
// stabilised 3° approach at 145 kt, a flare from about 30 ft that takes the
// sink rate from about 730 fpm to 170 fpm over 5 seconds, a touchdown about
// 1,450 ft past the threshold at 1.18 G, and a rollout of about 2 km.

export type ProfileState = {
  at: number;
  latitude: number;
  longitude: number;
  altitude: number;
  height: number;
  groundElevation: number;
  groundSpeed: number;
  indicatedAirspeed: number;
  verticalSpeed: number;
  pitch: number;
  bank: number;
  heading: number;
  gForce: number;
  gearDown: boolean;
  flapsHandle: number;
  onGround: boolean;
  onRunway: boolean;
};

export type TouchdownState = {
  at: number;
  verticalSpeed: number;
  pitch: number;
  bank: number;
  heading: number;
  latitude: number;
  longitude: number;
};

export type FlownProfile = {
  states: ProfileState[];
  touchdowns: TouchdownState[];
};

type Waypoint = [alongM: number, value: number];

const STEP_S = 0.1;
const KNOTS_PER_MPS = 1.943844;
const FEET_PER_METRE = 3.28084;
const GLIDE_SLOPE = Math.tan((3 * Math.PI) / 180);
const THRESHOLD_CROSSING_FT = 50;

const LINE_UP_HOLD_S = 8;
const LINE_UP_ALONG_M = 60;
const ROLL_ACCELERATION_MPS2 = 1.6;
const ROTATE_KT = 155;
const ROTATION_RATE_DEG_S = 2.8;
const LIFTOFF_PITCH_DEG = 8.5;
const INITIAL_CLIMB_PITCH_DEG = 15;
const ACCELERATION_PITCH_DEG = 10;
const INITIAL_CLIMB_FPM = 2_300;
const ACCELERATION_CLIMB_FPM = 1_700;
const INITIAL_CLIMB_KT = 172;
const ACCELERATION_TARGET_KT = 250;
const ACCELERATION_HEIGHT_FT = 1_500;
const GEAR_UP_AFTER_S = 3;
const TAKEOFF_FLAPS = 2;
const CLIMB_DRIFT_MPS = 0.8;

const RECORDING_CEILING_FT = 5_000;
const LONGEST_PROFILE_S = 1_800;

const FLARE_HEIGHT_FT = 32;
const TOUCHDOWN_SINK_FPM = -168.4;
const TOUCHDOWN_SPEED_LOSS_KT = 6;
const TOUCHDOWN_PITCH_GAIN_DEG = 2.5;
const APPROACH_PITCH_DEG = 2.5;
const TOUCHDOWN_BANK_DEG = 0.4;
const DEROTATION_S = 4;
const BRAKING_MPS2 = 2.2;
const BRAKING_UNTIL_KT = 60;
const SLOWING_MPS2 = 1.3;
const SLOWING_UNTIL_KT = 25;
const EXIT_ALONG_M = 2_050;
const EXIT_SIDESTEP_MPS = 5;
const EXIT_TURN_DEG_S = 3;
const EXIT_TURN_MAX_DEG = 30;

const APPROACH_START_ALONG_M = -34_000;
const LEVEL_OFF_ALONG_M = -26_000;
const LEVEL_FT = 3_000;
const APPROACH_START_FT = 5_300;
const GEAR_DOWN_ALONG_M = -13_500;

const APPROACH_SPEEDS: Waypoint[] = [
  [-34_000, 220],
  [-24_000, 220],
  [-17_000, 180],
  [-10_000, 160],
  [-6_000, 145],
  [0, 145],
];

const APPROACH_FLAPS: Waypoint[] = [
  [-22_000, 1],
  [-16_000, 2],
  [-12_000, 3],
  [-10_000, 4],
];

function assertWithinLongestProfile(t: number): void {
  if (t > LONGEST_PROFILE_S) {
    throw new Error(`A seeded profile ran past ${LONGEST_PROFILE_S} s`);
  }
}

function headwindKt(heightFt: number): number {
  return 8 + 7 * Math.min(1, Math.max(0, heightFt) / 3_000);
}

function trueAirspeedKt(indicatedKt: number, altitudeFt: number): number {
  return indicatedKt * (1 + (0.02 * altitudeFt) / 1_000);
}

function groundSpeedMps(
  indicatedKt: number,
  altitudeFt: number,
  heightFt: number,
): number {
  return (
    (trueAirspeedKt(indicatedKt, altitudeFt) - headwindKt(heightFt)) /
    KNOTS_PER_MPS
  );
}

function approach(value: number, target: number, maxStep: number): number {
  return value + Math.max(-maxStep, Math.min(maxStep, target - value));
}

function interpolate(waypoints: Waypoint[], alongM: number): number {
  const [first] = waypoints;
  const last = waypoints[waypoints.length - 1];

  if (alongM <= first[0]) {
    return first[1];
  }

  if (alongM >= last[0]) {
    return last[1];
  }

  const index = waypoints.findIndex(([along]) => along > alongM);
  const [fromAlong, fromValue] = waypoints[index - 1];
  const [toAlong, toValue] = waypoints[index];

  return (
    fromValue +
    ((toValue - fromValue) * (alongM - fromAlong)) / (toAlong - fromAlong)
  );
}

function stepValue(waypoints: Waypoint[], alongM: number): number {
  return waypoints.filter(([along]) => alongM >= along).length;
}

function smoothstep(from: number, to: number, value: number): number {
  const x = Math.max(0, Math.min(1, (value - from) / (to - from)));

  return x * x * (3 - 2 * x);
}

function softMin(a: number, b: number, softness: number): number {
  return (
    -softness * Math.log(Math.exp(-a / softness) + Math.exp(-b / softness))
  );
}

function softMax(a: number, b: number, softness: number): number {
  return -softMin(-a, -b, softness);
}

function state(
  frame: RunwayFrame,
  at: number,
  alongM: number,
  rightM: number,
  headingOffsetDeg: number,
): Pick<
  ProfileState,
  'at' | 'latitude' | 'longitude' | 'heading' | 'groundElevation'
> {
  const point = pointOnRunway(frame, alongM, rightM);

  return {
    at,
    latitude: point.latitude,
    longitude: point.longitude,
    heading: headingOnRunway(frame, headingOffsetDeg),
    groundElevation: frame.elevationFt,
  };
}

export function flyTakeoff(runway: RunwayEnds, liftoffAt: Date): FlownProfile {
  const frame = runwayFrame(runway);
  const states: ProfileState[] = [];
  let t = 0;
  let along = LINE_UP_ALONG_M;
  let speed = 0;
  let indicated = 0;
  let height = 0;
  let verticalSpeed = 0;
  let pitch = 0;
  let liftoffT: number | null = null;
  let rightAtLiftoff = 0;

  while (height < RECORDING_CEILING_FT + 200) {
    assertWithinLongestProfile(t);

    if (liftoffT === null && t >= LINE_UP_HOLD_S) {
      speed += ROLL_ACCELERATION_MPS2 * STEP_S;
      indicated = speed * KNOTS_PER_MPS + headwindKt(0);

      if (indicated >= ROTATE_KT) {
        pitch = Math.min(
          pitch + ROTATION_RATE_DEG_S * STEP_S,
          INITIAL_CLIMB_PITCH_DEG,
        );
      }

      if (pitch >= LIFTOFF_PITCH_DEG) {
        liftoffT = t;
        rightAtLiftoff = 0.8 + 1.2 * Math.sin(t / 9);
      }
    } else if (liftoffT !== null) {
      const accelerating = height >= ACCELERATION_HEIGHT_FT;

      pitch = approach(
        pitch,
        accelerating ? ACCELERATION_PITCH_DEG : INITIAL_CLIMB_PITCH_DEG,
        ROTATION_RATE_DEG_S * STEP_S,
      );
      verticalSpeed = approach(
        verticalSpeed,
        accelerating ? ACCELERATION_CLIMB_FPM : INITIAL_CLIMB_FPM,
        600 * STEP_S,
      );
      height += (verticalSpeed / 60) * STEP_S;
      indicated = approach(
        indicated,
        accelerating ? ACCELERATION_TARGET_KT : INITIAL_CLIMB_KT,
        1.0 * STEP_S,
      );
      speed = groundSpeedMps(indicated, frame.elevationFt + height, height);
    }

    along += speed * STEP_S;

    const airborne = liftoffT !== null;
    const since = liftoffT === null ? 0 : t - liftoffT;
    const right = airborne
      ? rightAtLiftoff + CLIMB_DRIFT_MPS * since
      : 0.8 + 1.2 * Math.sin(t / 9);
    const rotating = !airborne && indicated >= ROTATE_KT;

    states.push({
      ...state(
        frame,
        t * 1_000,
        along,
        right,
        airborne ? 0.4 : 0.3 * Math.cos(t / 9),
      ),
      altitude: frame.elevationFt + height,
      height,
      groundSpeed: speed * KNOTS_PER_MPS,
      indicatedAirspeed: indicated,
      verticalSpeed,
      pitch,
      bank: airborne ? 0.6 * Math.sin(since / 7) : 0.05 * Math.sin(t),
      gForce: airborne
        ? since < 4
          ? 1.12 - 0.02 * since
          : 1 + 0.01 * Math.sin(t / 3)
        : rotating
          ? 1.06
          : 1 + 0.015 * Math.sin(t * 7.3),
      gearDown: !airborne || since < GEAR_UP_AFTER_S,
      flapsHandle: indicated < 205 ? TAKEOFF_FLAPS : indicated < 225 ? 1 : 0,
      onGround: !airborne,
      onRunway: !airborne,
    });

    t += STEP_S;
  }

  const shift = liftoffAt.getTime() - (liftoffT ?? 0) * 1_000;

  return {
    states: states.map((entry) => ({ ...entry, at: entry.at + shift })),
    touchdowns: [],
  };
}

function approachHeightFt(alongM: number): number {
  const descent =
    LEVEL_FT +
    ((LEVEL_OFF_ALONG_M - alongM) /
      (LEVEL_OFF_ALONG_M - APPROACH_START_ALONG_M)) *
      (APPROACH_START_FT - LEVEL_FT);
  const arrival = softMax(LEVEL_FT, descent, 60);
  const glide = THRESHOLD_CROSSING_FT + -alongM * FEET_PER_METRE * GLIDE_SLOPE;
  const wobble =
    22 *
    Math.sin(alongM / 2_700) *
    Math.max(0, Math.min(1, -alongM / 17_000)) *
    (1 - smoothstep(2_700, 3_000, glide));

  return softMin(arrival, glide, 60) + wobble;
}

function approachRightM(alongM: number): number {
  const intercept = 520 * (1 - smoothstep(-27_000, -18_000, alongM));
  const wander =
    (1.5 + 6 * Math.max(0, Math.min(1, -alongM / 17_000))) *
    Math.sin(alongM / 1_300);

  return intercept + wander;
}

function approachBankDeg(alongM: number): number {
  const turn = Math.sin(Math.PI * smoothstep(-27_000, -18_000, alongM));

  return 11 * turn + 0.6 * Math.sin(alongM / 1_700);
}

export function flyLanding(
  runway: RunwayEnds,
  touchdownAt: Date,
): FlownProfile {
  const frame = runwayFrame(runway);
  const states: ProfileState[] = [];
  const touchdowns: TouchdownState[] = [];
  let t = 0;
  let along = APPROACH_START_ALONG_M;
  let height = approachHeightFt(along);
  let flareT: number | null = null;
  let flareSink = 0;
  let flareIndicated = 0;
  let flareRight = 0;
  let touchdownT: number | null = null;
  let touchdownRight = 0;
  let speed = 0;
  let exitRight = 0;
  let exitTurn = 0;

  while (true) {
    assertWithinLongestProfile(t);

    const previousHeight = height;
    let indicated: number;
    let verticalSpeed: number;
    let pitch: number;
    let right: number;
    let bank: number;
    let headingOffset: number;
    let gForce: number;
    let onGround = false;

    if (flareT === null && approachHeightFt(along) <= FLARE_HEIGHT_FT) {
      flareT = t;
      flareSink = states[states.length - 1].verticalSpeed;
      flareIndicated = interpolate(APPROACH_SPEEDS, along);
      flareRight = approachRightM(along);
    }

    if (flareT === null) {
      indicated = interpolate(APPROACH_SPEEDS, along);
      speed = groundSpeedMps(indicated, frame.elevationFt + height, height);
      along += speed * STEP_S;
      height = approachHeightFt(along);
      verticalSpeed = ((height - previousHeight) / STEP_S) * 60;
      pitch = along >= GEAR_DOWN_ALONG_M ? APPROACH_PITCH_DEG : 3.0;
      right = approachRightM(along);
      bank = approachBankDeg(along);
      headingOffset =
        (Math.atan((approachRightM(along + 50) - right) / 50) * 180) / Math.PI;
      gForce = 1 / Math.cos((bank * Math.PI) / 180) + 0.01 * Math.sin(t / 2);
    } else if (touchdownT === null) {
      const ratio = TOUCHDOWN_SINK_FPM / flareSink;
      const timeConstant = FLARE_HEIGHT_FT / ((-flareSink / 60) * (1 - ratio));
      const flareDuration = -timeConstant * Math.log(ratio);
      const tau = t - flareT;
      const decay = Math.exp(-tau / timeConstant);

      indicated =
        flareIndicated -
        (TOUCHDOWN_SPEED_LOSS_KT * Math.min(tau, flareDuration)) /
          flareDuration;
      speed = groundSpeedMps(indicated, frame.elevationFt + height, height);
      along += speed * STEP_S;
      height = Math.max(
        0,
        FLARE_HEIGHT_FT - (-flareSink / 60) * timeConstant * (1 - decay),
      );
      verticalSpeed = flareSink * decay;
      pitch =
        APPROACH_PITCH_DEG +
        (TOUCHDOWN_PITCH_GAIN_DEG * (1 - decay)) / (1 - ratio);
      right = flareRight + 0.4 * (tau / flareDuration);
      bank = TOUCHDOWN_BANK_DEG * (tau / flareDuration);
      headingOffset = 0.2;
      gForce = 1 + 0.06 * (tau / flareDuration);

      if (tau >= flareDuration) {
        touchdownT = t;
        touchdownRight = right;
        height = 0;
        verticalSpeed = TOUCHDOWN_SINK_FPM;
        onGround = true;
      }
    } else {
      const since = t - touchdownT;
      const knots = speed * KNOTS_PER_MPS;
      const deceleration =
        knots > BRAKING_UNTIL_KT
          ? BRAKING_MPS2
          : knots > SLOWING_UNTIL_KT
            ? SLOWING_MPS2
            : 0.05;

      speed = Math.max(5, speed - deceleration * STEP_S);
      along += speed * STEP_S;

      if (along >= EXIT_ALONG_M) {
        exitRight += EXIT_SIDESTEP_MPS * STEP_S;
        exitTurn = Math.min(
          EXIT_TURN_MAX_DEG,
          exitTurn + EXIT_TURN_DEG_S * STEP_S,
        );
      }

      indicated = Math.max(0, speed * KNOTS_PER_MPS + headwindKt(0));
      height = 0;
      verticalSpeed = 0;
      pitch = Math.max(
        0,
        (APPROACH_PITCH_DEG + TOUCHDOWN_PITCH_GAIN_DEG) *
          (1 - since / DEROTATION_S),
      );
      right =
        touchdownRight +
        (0.6 - touchdownRight) * smoothstep(0, 12, since) +
        0.4 * Math.sin(since / 5) +
        exitRight;
      bank = TOUCHDOWN_BANK_DEG * Math.max(0, 1 - since);
      headingOffset = 0.15 * Math.cos(since / 5) + exitTurn;
      gForce =
        since < 0.2 ? 1.18 : since < 0.5 ? 1.04 : 1 + 0.02 * Math.sin(t * 6.1);
      onGround = true;
    }

    const onRunway = onGround && Math.abs(right) < frame.widthM / 2 + 8;

    states.push({
      ...state(frame, t * 1_000, along, right, headingOffset),
      altitude: frame.elevationFt + height,
      height,
      groundSpeed: speed * KNOTS_PER_MPS,
      indicatedAirspeed: indicated,
      verticalSpeed,
      pitch,
      bank,
      gForce,
      gearDown: along >= GEAR_DOWN_ALONG_M,
      flapsHandle: stepValue(APPROACH_FLAPS, along),
      onGround,
      onRunway,
    });

    if (touchdownT === t) {
      const landed = states[states.length - 1];

      touchdowns.push({
        at: landed.at,
        verticalSpeed: TOUCHDOWN_SINK_FPM,
        pitch: landed.pitch,
        bank: landed.bank,
        heading: landed.heading,
        latitude: landed.latitude,
        longitude: landed.longitude,
      });
    }

    if (onGround && !onRunway && t - (touchdownT ?? t) > 3) {
      const stillOff = states
        .slice(-30)
        .every((entry) => entry.onGround && !entry.onRunway);

      if (stillOff) {
        break;
      }
    }

    t += STEP_S;
  }

  const shift = touchdownAt.getTime() - (touchdownT ?? 0) * 1_000;

  return {
    states: states.map((entry) => ({ ...entry, at: entry.at + shift })),
    touchdowns: touchdowns.map((entry) => ({ ...entry, at: entry.at + shift })),
  };
}
