import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { FlightEventScope } from '../../model/event.model';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { GetUserByIdQuery } from '../../../users/application/query/get-user-by-id.query';
import { UserRole } from '../../../users/model/user-role.model';
import { assertMayCaptain } from '../../model/policy/captain.policy';

export class MarkAsReadyCommand {
  constructor(
    public readonly flightId: string,
    public readonly initiatorId: string,
    public readonly captainId: string,
  ) {}
}

@CommandHandler(MarkAsReadyCommand)
export class MarkFlightAsReadyHandler implements ICommandHandler<MarkAsReadyCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly loadsheetsRepository: FlightLoadsheetsRepository,
    private readonly domainEvents: DomainEventEmitter,
    private readonly queryBus: QueryBus,
  ) {}

  async execute(command: MarkAsReadyCommand): Promise<void> {
    const { flightId, initiatorId, captainId } = command;
    const flight = await this.flightsRepository.load(flightId);

    const captain = await this.queryBus.execute(
      new GetUserByIdQuery(captainId),
    );
    assertMayCaptain(captain.role === UserRole.CabinCrew);

    const hasPreliminaryLoadsheet =
      await this.loadsheetsRepository.hasAny(flightId);

    flight.markAsReady(
      { id: initiatorId, scope: FlightEventScope.User },
      hasPreliminaryLoadsheet,
      captainId,
    );

    await this.flightsRepository.save(flight);
    await this.domainEvents.emitRecordedAsync(flight);
  }
}
