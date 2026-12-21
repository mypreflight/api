import { ApiProperty } from '@nestjs/swagger';

export const PROFILE_CHUNK_MAX_SAMPLES = 600;

export const PROFILE_CHUNK_MAX_OFFSET_MS = 600_000;

export const PROFILE_CHUNK_MAX_TOUCHDOWNS = 20;

export type ProfileSamples = {
  offsetMs: number[];
  latitude: number[];
  longitude: number[];
  altitude: number[];
  onGround: boolean[];
  height: number[] | null;
  groundElevation: number[] | null;
  groundSpeed: number[] | null;
  indicatedAirspeed: number[] | null;
  verticalSpeed: number[] | null;
  pitch: number[] | null;
  bank: number[] | null;
  heading: number[] | null;
  gForce: number[] | null;
  gearDown: boolean[] | null;
  flapsHandle: number[] | null;
  onRunway: boolean[] | null;
  slewActive: boolean[] | null;
  simulationRate: number[] | null;
};

export type ProfileTouchdown = {
  offsetMs: number;
  verticalSpeed: number;
  pitch: number;
  bank: number;
  heading: number;
  latitude: number;
  longitude: number;
};

export type ProfileChunk = {
  flightId: string;
  startedAt: Date;
  receivedAt: Date;
  transponderVersion: string;
  simulator: string;
  samples: ProfileSamples;
  touchdowns: ProfileTouchdown[];
};

export type NewProfileChunk = Omit<ProfileChunk, 'receivedAt'>;

export class ProfileSamplesResponse {
  @ApiProperty({
    description: 'Milliseconds from `startedAt` to each sample',
    type: [Number],
  })
  offsetMs!: number[];

  @ApiProperty({ description: 'Latitude in degrees', type: [Number] })
  latitude!: number[];

  @ApiProperty({ description: 'Longitude in degrees', type: [Number] })
  longitude!: number[];

  @ApiProperty({
    description: 'True altitude above mean sea level, in feet',
    type: [Number],
  })
  altitude!: number[];

  @ApiProperty({
    description: 'Whether the aircraft is on the ground',
    type: [Boolean],
  })
  onGround!: boolean[];

  @ApiProperty({
    description:
      'Height of the aircraft above the ground under it, in feet, near zero on the wheels',
    type: [Number],
    nullable: true,
  })
  height!: number[] | null;

  @ApiProperty({
    description: 'Elevation of the ground under the aircraft, in feet',
    type: [Number],
    nullable: true,
  })
  groundElevation!: number[] | null;

  @ApiProperty({
    description: 'Ground speed in knots',
    type: [Number],
    nullable: true,
  })
  groundSpeed!: number[] | null;

  @ApiProperty({
    description: 'Indicated airspeed in knots',
    type: [Number],
    nullable: true,
  })
  indicatedAirspeed!: number[] | null;

  @ApiProperty({
    description: 'Vertical speed in feet per minute, climbing positive',
    type: [Number],
    nullable: true,
  })
  verticalSpeed!: number[] | null;

  @ApiProperty({
    description: 'Pitch in degrees, nose up positive',
    type: [Number],
    nullable: true,
  })
  pitch!: number[] | null;

  @ApiProperty({
    description: 'Bank in degrees, right wing down positive',
    type: [Number],
    nullable: true,
  })
  bank!: number[] | null;

  @ApiProperty({
    description: 'True heading in degrees',
    type: [Number],
    nullable: true,
  })
  heading!: number[] | null;

  @ApiProperty({
    description: 'Load factor in G',
    type: [Number],
    nullable: true,
  })
  gForce!: number[] | null;

  @ApiProperty({
    description: 'Whether the gear handle is down',
    type: [Boolean],
    nullable: true,
  })
  gearDown!: boolean[] | null;

  @ApiProperty({
    description: 'Flap handle position, 0 being flaps up',
    type: [Number],
    nullable: true,
  })
  flapsHandle!: number[] | null;

  @ApiProperty({
    description: 'Whether the aircraft is on a runway',
    type: [Boolean],
    nullable: true,
  })
  onRunway!: boolean[] | null;

  @ApiProperty({
    description: 'Whether slew mode is on',
    type: [Boolean],
    nullable: true,
  })
  slewActive!: boolean[] | null;

  @ApiProperty({
    description: 'Simulation rate, 1 being real time',
    type: [Number],
    nullable: true,
  })
  simulationRate!: number[] | null;
}

export class ProfileTouchdownResponse {
  @ApiProperty({ description: 'Milliseconds from `startedAt`', example: 4200 })
  offsetMs!: number;

  @ApiProperty({
    description:
      'Vertical speed at touchdown in feet per minute, sinking negative',
    example: -168,
  })
  verticalSpeed!: number;

  @ApiProperty({ description: 'Pitch at touchdown in degrees', example: 5 })
  pitch!: number;

  @ApiProperty({ description: 'Bank at touchdown in degrees', example: 0.4 })
  bank!: number;

  @ApiProperty({
    description: 'True heading at touchdown in degrees',
    example: 302.1,
  })
  heading!: number;

  @ApiProperty({ description: 'Latitude at touchdown', example: 40.629 })
  latitude!: number;

  @ApiProperty({ description: 'Longitude at touchdown', example: -73.7744 })
  longitude!: number;
}

export class ProfileChunkResponse {
  @ApiProperty({
    description: 'When the first sample was taken, by the simulator PC clock',
    example: '2026-01-02T02:28:41.000Z',
  })
  startedAt!: string;

  @ApiProperty({
    description: 'When the API received the chunk',
    example: '2026-01-02T02:29:12.000Z',
  })
  receivedAt!: string;

  @ApiProperty({
    description: 'The Transponder version that sent it',
    example: '1.14.0',
  })
  transponderVersion!: string;

  @ApiProperty({
    description: 'The simulator it was recorded in',
    example: 'SunRise 12.1',
  })
  simulator!: string;

  @ApiProperty({ type: ProfileSamplesResponse })
  samples!: ProfileSamplesResponse;

  @ApiProperty({ type: [ProfileTouchdownResponse] })
  touchdowns!: ProfileTouchdownResponse[];
}
