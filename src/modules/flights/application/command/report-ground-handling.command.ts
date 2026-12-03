import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { GroundHandlingRepository } from '../../infra/database/repository/ground-handling.repository';
import { FlightEventsGateway } from '../../infra/gateway/flight-events.gateway';
import { toGroundHandlingResponse } from '../../infra/http/request/ground-handling.dto';
import { GetUserGsxSettingsQuery } from '../../../users/application/query/get-user-gsx-settings.query';
import {
  GroundHandling,
  GroundHandlingReport,
  GroundHandlingService,
} from '../../model/ground-handling';
import {
  GroundHandlingReportableByCaptainOnlyError,
  GsxAutomationDisabledError,
} from '../../model/error/flight.error';

export class ReportGroundHandlingCommand {
  constructor(
    public readonly flightId: string,
    public readonly reporterId: string,
    public readonly service: GroundHandlingService,
    public readonly report: GroundHandlingReport,
  ) {}
}

@CommandHandler(ReportGroundHandlingCommand)
export class ReportGroundHandlingHandler implements ICommandHandler<ReportGroundHandlingCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly flightsRepository: FlightsRepository,
    private readonly groundHandlingRepository: GroundHandlingRepository,
    private readonly gateway: FlightEventsGateway,
  ) {}

  async execute(command: ReportGroundHandlingCommand): Promise<void> {
    const { flightId, reporterId, service, report } = command;
    const flight = await this.flightsRepository.load(flightId);

    if (flight.captainId !== reporterId) {
      throw new GroundHandlingReportableByCaptainOnlyError();
    }

    flight.assertCanReportGroundHandling(service);

    const settings = await this.queryBus.execute(
      new GetUserGsxSettingsQuery(reporterId),
    );

    if (!settings.integrationEnabled) {
      throw new GsxAutomationDisabledError();
    }

    const now = new Date();
    const stored = await this.groundHandlingRepository.find(flightId, service);
    const handling =
      stored ?? GroundHandling.start(flightId, service, report, now);

    if (stored !== null) {
      stored.report(report, now);
    }

    await this.groundHandlingRepository.save(handling);
    await this.gateway.publishGroundHandling(
      flightId,
      toGroundHandlingResponse(handling),
    );
  }
}
