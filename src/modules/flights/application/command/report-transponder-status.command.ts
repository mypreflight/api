import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { TransponderStatusRepository } from '../../infra/cache/transponder-status.repository';
import { FlightEventsGateway } from '../../infra/gateway/flight-events.gateway';
import { toTransponderStatusResponse } from '../../infra/http/request/transponder-status.dto';
import {
  GsxConnection,
  SimulatorConnection,
  TransponderStatus,
} from '../../model/transponder-status.model';
import { assertCanReportTransponderStatus } from '../../model/policy/transponder-status.policy';

export class ReportTransponderStatusCommand {
  constructor(
    public readonly flightId: string,
    public readonly reporterId: string,
    public readonly simulator: SimulatorConnection,
    public readonly gsx: GsxConnection,
    public readonly localFeedPort: number | null,
  ) {}
}

@CommandHandler(ReportTransponderStatusCommand)
export class ReportTransponderStatusHandler implements ICommandHandler<ReportTransponderStatusCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly transponderStatusRepository: TransponderStatusRepository,
    private readonly gateway: FlightEventsGateway,
  ) {}

  async execute(command: ReportTransponderStatusCommand): Promise<void> {
    const { flightId, reporterId, simulator, gsx, localFeedPort } = command;
    const flight = await this.flightsRepository.load(flightId);

    assertCanReportTransponderStatus(flight.captainId === reporterId);

    const now = new Date();
    const status: TransponderStatus = {
      flightId,
      simulator,
      gsx,
      localFeedPort,
      receivedAt: now,
    };

    await this.transponderStatusRepository.save(status);
    await this.gateway.publishTransponderStatus(
      flightId,
      toTransponderStatusResponse(status, now),
    );
  }
}
