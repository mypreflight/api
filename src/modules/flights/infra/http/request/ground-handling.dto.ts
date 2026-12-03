import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsInt,
  IsString,
  Length,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  GroundHandling,
  GroundHandlingReport,
  GroundHandlingService,
  GroundHandlingState,
} from '../../../model/ground-handling';

export class GroundHandlingCountDto {
  @ApiProperty({ description: 'How many are done so far', example: 87 })
  @IsInt()
  @Min(0)
  done!: number;

  @ApiProperty({ description: 'How many there are in all', example: 180 })
  @IsInt()
  @Min(0)
  total!: number;
}

export class GroundHandlingHoldDto extends GroundHandlingCountDto {
  @ApiProperty({
    description: 'The hold as GSX names it, such as `front` or `rear`',
    example: 'front',
  })
  @IsString()
  @Length(1, 32)
  hold!: string;

  @ApiProperty({
    description: 'The unit GSX counts the hold in, such as `ULDs`',
    example: 'ULDs',
  })
  @IsString()
  @Length(0, 32)
  unit!: string;

  @ApiProperty({
    description: 'The trip of the cargo train serving the hold',
    example: 3,
    nullable: true,
    required: false,
    type: Number,
  })
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  trip?: number | null;

  @ApiProperty({
    description: 'How many trips the hold needs',
    example: 5,
    nullable: true,
    required: false,
    type: Number,
  })
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(1)
  trips?: number | null;
}

export class ReportGroundHandlingDto {
  @ApiProperty({
    description: 'The ground service the report is about',
    enum: GroundHandlingService,
    example: GroundHandlingService.Boarding,
  })
  @IsEnum(GroundHandlingService)
  service!: GroundHandlingService;

  @ApiProperty({
    description: "The service's state in GSX",
    enum: GroundHandlingState,
    example: GroundHandlingState.Performing,
  })
  @IsEnum(GroundHandlingState)
  state!: GroundHandlingState;

  @ApiProperty({
    description:
      'Passengers boarded or off, as GSX counts them. Leave it out or send `null` when GSX publishes none: the stored count is kept',
    type: GroundHandlingCountDto,
    nullable: true,
    required: false,
  })
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @ValidateNested()
  @Type(() => GroundHandlingCountDto)
  passengers?: GroundHandlingCountDto | null;

  @ApiProperty({
    description: 'Checked bags handled so far, in percent',
    example: 60,
    nullable: true,
    required: false,
    type: Number,
  })
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsInt()
  @Min(0)
  @Max(100)
  bagsPercent?: number | null;

  @ApiProperty({
    description:
      'Cargo per hold, as GSX counts it. Leave it out or send an empty list when GSX publishes none: the stored holds are kept',
    type: [GroundHandlingHoldDto],
    required: false,
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => GroundHandlingHoldDto)
  holds?: GroundHandlingHoldDto[];
}

export function toGroundHandlingReport(
  body: ReportGroundHandlingDto,
): GroundHandlingReport {
  return {
    state: body.state,
    passengers:
      body.passengers === undefined || body.passengers === null
        ? null
        : { done: body.passengers.done, total: body.passengers.total },
    bagsPercent: body.bagsPercent ?? null,
    holds: (body.holds ?? []).map((hold) => ({
      hold: hold.hold,
      unit: hold.unit,
      done: hold.done,
      total: hold.total,
      trip: hold.trip ?? null,
      trips: hold.trips ?? null,
    })),
  };
}

export class GroundHandlingPassengersResponse {
  @ApiProperty({ example: 87 })
  done!: number;

  @ApiProperty({ example: 180 })
  total!: number;

  @ApiProperty({
    description:
      'When the passengers should all be done, from their pace so far. Null until they have moved, once they are done, and unless the service is performing',
    example: '2026-12-03T10:42:00.000Z',
    nullable: true,
    type: String,
  })
  estimatedDoneAt!: string | null;
}

export class GroundHandlingHoldResponse {
  @ApiProperty({ example: 'front' })
  hold!: string;

  @ApiProperty({ example: 'ULDs' })
  unit!: string;

  @ApiProperty({ example: 12 })
  done!: number;

  @ApiProperty({ example: 20 })
  total!: number;

  @ApiProperty({ example: 3, nullable: true, type: Number })
  trip!: number | null;

  @ApiProperty({ example: 5, nullable: true, type: Number })
  trips!: number | null;

  @ApiProperty({
    description:
      "When the hold should be done, from its pace so far. Null until it has moved, once it's done, and unless the service is performing",
    example: '2026-12-03T10:45:00.000Z',
    nullable: true,
    type: String,
  })
  estimatedDoneAt!: string | null;
}

export class GroundHandlingResponse {
  @ApiProperty({ example: '05986dd3-ff01-4112-ad35-ecd85db05c77' })
  flightId!: string;

  @ApiProperty({
    enum: GroundHandlingService,
    example: GroundHandlingService.Boarding,
  })
  service!: GroundHandlingService;

  @ApiProperty({
    enum: GroundHandlingState,
    example: GroundHandlingState.Performing,
  })
  state!: GroundHandlingState;

  @ApiProperty({
    description: 'When the first report of this run arrived',
    example: '2026-12-03T10:20:00.000Z',
  })
  startedAt!: string;

  @ApiProperty({
    description: 'When the latest report arrived',
    example: '2026-12-03T10:31:00.000Z',
  })
  lastSeenAt!: string;

  @ApiProperty({
    description: 'When GSX first reported the service completed',
    example: null,
    nullable: true,
    type: String,
  })
  completedAt!: string | null;

  @ApiProperty({ type: GroundHandlingPassengersResponse, nullable: true })
  passengers!: GroundHandlingPassengersResponse | null;

  @ApiProperty({ example: 60, nullable: true, type: Number })
  bagsPercent!: number | null;

  @ApiProperty({ type: [GroundHandlingHoldResponse] })
  holds!: GroundHandlingHoldResponse[];

  @ApiProperty({
    description:
      'When the service should finish: the latest of the passengers and the holds still going. Null unless the service is performing, while any of them has no pace yet, and once every count is full',
    example: '2026-12-03T10:45:00.000Z',
    nullable: true,
    type: String,
  })
  estimatedCompletionAt!: string | null;
}

export function toGroundHandlingResponse(
  handling: GroundHandling,
): GroundHandlingResponse {
  const snapshot = handling.snapshot();
  const estimate = handling.estimate();

  return {
    flightId: snapshot.flightId,
    service: snapshot.service,
    state: snapshot.state,
    startedAt: snapshot.startedAt.toISOString(),
    lastSeenAt: snapshot.lastSeenAt.toISOString(),
    completedAt: iso(snapshot.completedAt),
    passengers:
      snapshot.passengers === null
        ? null
        : {
            done: snapshot.passengers.done,
            total: snapshot.passengers.total,
            estimatedDoneAt: iso(estimate.passengers),
          },
    bagsPercent: snapshot.bagsPercent,
    holds: snapshot.holds.map((hold, index) => ({
      hold: hold.hold,
      unit: hold.unit,
      done: hold.done,
      total: hold.total,
      trip: hold.trip,
      trips: hold.trips,
      estimatedDoneAt: iso(estimate.holds[index]),
    })),
    estimatedCompletionAt: iso(estimate.completion),
  };
}

function iso(date: Date | null): string | null {
  return date === null ? null : date.toISOString();
}
