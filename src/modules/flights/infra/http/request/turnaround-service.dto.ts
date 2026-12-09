import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import {
  TurnaroundService,
  TurnaroundServiceReport,
  TurnaroundServiceState,
} from '../../../model/turnaround-service.model';

export class ReportTurnaroundServiceDto {
  @ApiProperty({
    description:
      'The GSX service the report is about. Boarding and deboarding have their own report',
    enum: TurnaroundService,
    example: TurnaroundService.Refueling,
  })
  @IsEnum(TurnaroundService)
  service!: TurnaroundService;

  @ApiProperty({
    description: "The service's new state in GSX",
    enum: TurnaroundServiceState,
    example: TurnaroundServiceState.Performing,
  })
  @IsEnum(TurnaroundServiceState)
  state!: TurnaroundServiceState;

  @ApiProperty({
    description:
      'The company GSX names as performing the service, such as the fuel supplier',
    example: 'Total Energies',
    nullable: true,
    required: false,
    type: String,
  })
  @IsOptional()
  @IsString()
  @Length(1, 64)
  operator?: string | null;
}

export function toTurnaroundServiceReport(
  body: ReportTurnaroundServiceDto,
): TurnaroundServiceReport {
  return {
    service: body.service,
    state: body.state,
    operator: body.operator ?? null,
  };
}
