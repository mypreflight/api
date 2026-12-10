import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import {
  FlightEventScope,
  TurnaroundServiceWasChangedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { EventsRepository } from '../../infra/database/repository/events.repository';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { GetUserGsxSettingsQuery } from '../../../users/application/query/get-user-gsx-settings.query';
import { TurnaroundServiceReport } from '../../model/turnaround-service.model';
import {
  assertCanAutomateWithGsx,
  assertCanReportTurnaroundService,
} from '../../model/policy/ground-handling.policy';

export class ReportTurnaroundServiceCommand {
  constructor(
    public readonly flightId: string,
    public readonly reporterId: string,
    public readonly report: TurnaroundServiceReport,
  ) {}
}

@CommandHandler(ReportTurnaroundServiceCommand)
export class ReportTurnaroundServiceHandler implements ICommandHandler<ReportTurnaroundServiceCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly flightsRepository: FlightsRepository,
    private readonly eventsRepository: EventsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: ReportTurnaroundServiceCommand): Promise<void> {
    const { flightId, reporterId, report } = command;
    const flight = await this.flightsRepository.load(flightId);

    assertCanReportTurnaroundService(
      flight.status,
      flight.captainId === reporterId,
    );

    const query = new GetUserGsxSettingsQuery(reporterId);
    const settings = await this.queryBus.execute(query);

    assertCanAutomateWithGsx(settings.integrationEnabled);

    const recorded =
      await this.eventsRepository.findLatestTurnaroundServiceState(
        flightId,
        report.service,
      );

    if (recorded === report.state) {
      return;
    }

    await this.domainEvents.emitAsync(
      new TurnaroundServiceWasChangedEvent({
        flightId,
        scope: FlightEventScope.User,
        actorId: reporterId,
        payload: {
          service: report.service,
          state: report.state,
          operator: report.operator,
        },
      }),
    );
  }
}
