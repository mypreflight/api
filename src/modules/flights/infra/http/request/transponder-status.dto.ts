import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  GsxConnection,
  MAX_LOCAL_FEED_PORT,
  MIN_LOCAL_FEED_PORT,
  SimulatorConnection,
  TransponderStatus,
} from '../../../model/transponder-status.model';

export class ReportTransponderStatusDto {
  @ApiProperty({
    description: 'Whether the Transponder is connected to the flight simulator',
    enum: SimulatorConnection,
    example: SimulatorConnection.Connected,
  })
  @IsEnum(SimulatorConnection)
  simulator!: SimulatorConnection;

  @ApiProperty({
    description:
      'Whether the Transponder found GSX: `searching` while it looks for it, `unsupported` when GSX runs without the ground service feed, `off` when the Transponder is set not to read GSX',
    enum: GsxConnection,
    example: GsxConnection.Connected,
  })
  @IsEnum(GsxConnection)
  gsx!: GsxConnection;

  @ApiProperty({
    description:
      "The port the Transponder serves its live GSX feed on at `127.0.0.1`, on the pilot's own computer. Left out by a Transponder without the feed",
    example: 47744,
    minimum: MIN_LOCAL_FEED_PORT,
    maximum: MAX_LOCAL_FEED_PORT,
    nullable: true,
    required: false,
    type: Number,
  })
  @IsOptional()
  @IsInt()
  @Min(MIN_LOCAL_FEED_PORT)
  @Max(MAX_LOCAL_FEED_PORT)
  localFeedPort?: number | null;
}

export class TransponderStatusResponse {
  @ApiProperty({ example: 'b3899775-278e-4496-add1-21385a13d93e' })
  flightId!: string;

  @ApiProperty({ enum: SimulatorConnection })
  simulator!: SimulatorConnection;

  @ApiProperty({ enum: GsxConnection })
  gsx!: GsxConnection;

  @ApiProperty({
    description:
      "The port the Transponder serves its live GSX feed on at `127.0.0.1`, so a browser on the pilot's computer can read the counts as GSX publishes them. Null for a Transponder without the feed",
    example: 47744,
    nullable: true,
    type: Number,
  })
  localFeedPort!: number | null;

  @ApiProperty({
    description:
      'How many whole seconds before this message the API received the status. Zero when it is passed on as it arrives',
    example: 0,
  })
  ageSeconds!: number;
}

export function toTransponderStatusResponse(
  status: TransponderStatus,
  now: Date,
): TransponderStatusResponse {
  return {
    flightId: status.flightId,
    simulator: status.simulator,
    gsx: status.gsx,
    localFeedPort: status.localFeedPort,
    ageSeconds: Math.max(
      0,
      Math.floor((now.getTime() - status.receivedAt.getTime()) / 1000),
    ),
  };
}
