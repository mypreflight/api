import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import {
  GsxConnection,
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
    ageSeconds: Math.max(
      0,
      Math.floor((now.getTime() - status.receivedAt.getTime()) / 1000),
    ),
  };
}
