import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DomainEventEmitter } from '../../../../../core/domain/events/domain-event-emitter';

import { DiversionRepository } from '../../../infra/database/repository/diversion.repository';
import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import { assertCanReportDiversion } from '../../../model/policy/diversion.policy';
import { ReportDiversionRequest } from '../../../infra/http/request/diversion.dto';
import { JwtUser } from '../../../../auth/infra/http/request/jwt-user.dto';
import { DiversionWasReportedEvent } from '../../../../../core/domain/events/dto/flight.events';
import { scopeForActor } from '../../../model/mapper/flight-actor.mapper';

export class ReportFlightDiversionCommand {
  constructor(
    public readonly flightId: string,
    public readonly actor: JwtUser,
    public readonly payload: ReportDiversionRequest,
  ) {}
}

@CommandHandler(ReportFlightDiversionCommand)
export class ReportFlightDiversionHandler implements ICommandHandler<ReportFlightDiversionCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly diversionRepository: DiversionRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: ReportFlightDiversionCommand): Promise<void> {
    const { flightId, actor, payload } = command;
    const flight = await this.flightsRepository.load(flightId);

    assertCanReportDiversion(
      flight.status,
      await this.diversionRepository.existsActiveDiversion(flightId),
    );

    await this.diversionRepository.create(flightId, actor, payload);

    await this.domainEvents.emitAsync(
      new DiversionWasReportedEvent({
        flightId,
        scope: scopeForActor(actor),
        actorId: actor.sub,
      }),
    );
  }
}
