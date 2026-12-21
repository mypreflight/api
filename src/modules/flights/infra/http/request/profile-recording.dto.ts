import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { HasAlignedColumns } from '../../../../../core/validation/has-aligned-columns.validator';
import { IsStrictlyAscending } from '../../../../../core/validation/is-strictly-ascending.validator';
import {
  PROFILE_CHUNK_MAX_OFFSET_MS,
  PROFILE_CHUNK_MAX_SAMPLES,
  PROFILE_CHUNK_MAX_TOUCHDOWNS,
} from '../../../model/profile-recording.model';

const FINITE = { allowNaN: false, allowInfinity: false };

export class ProfileSamplesDto {
  @ApiProperty({
    description:
      'Milliseconds from `startedAt` to each sample, strictly ascending. Every other column has one value per entry here.',
    type: [Number],
    example: [0, 100, 200],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(PROFILE_CHUNK_MAX_SAMPLES)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(PROFILE_CHUNK_MAX_OFFSET_MS, { each: true })
  @IsStrictlyAscending()
  @HasAlignedColumns()
  offsetMs!: number[];

  @ApiProperty({ description: 'Latitude in degrees', type: [Number] })
  @IsArray()
  @IsNumber(FINITE, { each: true })
  @Min(-90, { each: true })
  @Max(90, { each: true })
  latitude!: number[];

  @ApiProperty({ description: 'Longitude in degrees', type: [Number] })
  @IsArray()
  @IsNumber(FINITE, { each: true })
  @Min(-180, { each: true })
  @Max(180, { each: true })
  longitude!: number[];

  @ApiProperty({
    description: 'True altitude above mean sea level, in feet',
    type: [Number],
  })
  @IsArray()
  @IsNumber(FINITE, { each: true })
  altitude!: number[];

  @ApiProperty({
    description: 'Whether the aircraft is on the ground',
    type: [Boolean],
  })
  @IsArray()
  @IsBoolean({ each: true })
  onGround!: boolean[];

  @ApiProperty({
    description:
      'Height of the aircraft above the ground under it, in feet, near zero on the wheels. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  height?: number[] | null;

  @ApiProperty({
    description:
      'Elevation of the ground under the aircraft, in feet. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  groundElevation?: number[] | null;

  @ApiProperty({
    description: 'Ground speed in knots. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  groundSpeed?: number[] | null;

  @ApiProperty({
    description:
      'Indicated airspeed in knots. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  indicatedAirspeed?: number[] | null;

  @ApiProperty({
    description:
      'Vertical speed in feet per minute, climbing positive. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  verticalSpeed?: number[] | null;

  @ApiProperty({
    description:
      'Pitch in degrees, nose up positive. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  pitch?: number[] | null;

  @ApiProperty({
    description:
      'Bank in degrees, right wing down positive. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  bank?: number[] | null;

  @ApiProperty({
    description:
      'True heading in degrees. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  heading?: number[] | null;

  @ApiProperty({
    description: 'Load factor in G. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  gForce?: number[] | null;

  @ApiProperty({
    description:
      'Whether the gear handle is down. Omitted when the simulator lacks it.',
    type: [Boolean],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsBoolean({ each: true })
  gearDown?: boolean[] | null;

  @ApiProperty({
    description:
      'Flap handle position, 0 being flaps up. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Min(0, { each: true })
  flapsHandle?: number[] | null;

  @ApiProperty({
    description:
      'Whether the aircraft is on a runway. Omitted when the simulator lacks it.',
    type: [Boolean],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsBoolean({ each: true })
  onRunway?: boolean[] | null;

  @ApiProperty({
    description:
      'Whether slew mode is on. Omitted when the simulator lacks it.',
    type: [Boolean],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsBoolean({ each: true })
  slewActive?: boolean[] | null;

  @ApiProperty({
    description:
      'Simulation rate, 1 being real time. Omitted when the simulator lacks it.',
    type: [Number],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsNumber(FINITE, { each: true })
  simulationRate?: number[] | null;
}

export class ProfileTouchdownDto {
  @ApiProperty({
    description: 'Milliseconds from `startedAt` to when it was seen',
    example: 4200,
  })
  @IsInt()
  @Min(0)
  @Max(PROFILE_CHUNK_MAX_OFFSET_MS)
  offsetMs!: number;

  @ApiProperty({
    description:
      'Vertical speed at touchdown in feet per minute, sinking negative',
    example: -168,
  })
  @IsNumber(FINITE)
  verticalSpeed!: number;

  @ApiProperty({
    description: 'Pitch at touchdown in degrees, nose up positive',
    example: 5,
  })
  @IsNumber(FINITE)
  pitch!: number;

  @ApiProperty({
    description: 'Bank at touchdown in degrees, right wing down positive',
    example: 0.4,
  })
  @IsNumber(FINITE)
  bank!: number;

  @ApiProperty({
    description: 'True heading at touchdown in degrees',
    example: 302.1,
  })
  @IsNumber(FINITE)
  heading!: number;

  @ApiProperty({ description: 'Latitude at touchdown', example: 40.629 })
  @IsNumber(FINITE)
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({ description: 'Longitude at touchdown', example: -73.7744 })
  @IsNumber(FINITE)
  @Min(-180)
  @Max(180)
  longitude!: number;
}

export class ReportProfileChunkDto {
  @ApiProperty({
    description: 'The Transponder version sending it',
    example: '1.14.0',
  })
  @IsString()
  @Length(1, 32)
  transponderVersion!: string;

  @ApiProperty({
    description: 'The simulator it was recorded in, as SimConnect names it',
    example: 'SunRise 12.1',
  })
  @IsString()
  @Length(1, 64)
  simulator!: string;

  @ApiProperty({
    description:
      'When the first sample was taken, by the simulator PC clock. A chunk sent again with the same time is stored once.',
    example: '2026-01-02T02:28:41.000Z',
    type: Date,
  })
  @Type(() => Date)
  @IsDate()
  startedAt!: Date;

  @ApiProperty({ type: ProfileSamplesDto })
  @ValidateNested()
  @Type(() => ProfileSamplesDto)
  samples!: ProfileSamplesDto;

  @ApiProperty({
    description:
      "The simulator's own touchdown values, each time they changed while recording",
    type: [ProfileTouchdownDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(PROFILE_CHUNK_MAX_TOUCHDOWNS)
  @ValidateNested({ each: true })
  @Type(() => ProfileTouchdownDto)
  touchdowns?: ProfileTouchdownDto[];
}
