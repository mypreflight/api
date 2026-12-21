import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { GetUserByIdQuery } from '../../../users/application/query/get-user-by-id.query';
import { UserRole } from '../../../users/model/user-role.model';
import { JwtUser } from '../../../auth/infra/http/request/jwt-user.dto';
import { flightActorFor } from '../../model/mapper/flight-actor.mapper';
import { assertMayCaptain } from '../../model/policy/captain.policy';

export class AssignCaptainCommand {
  constructor(
    public readonly flightId: string,
    public readonly actor: JwtUser,
    public readonly captainId: string,
  ) {}
}

@CommandHandler(AssignCaptainCommand)
export class AssignCaptainHandler implements ICommandHandler<AssignCaptainCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    private readonly domainEvents: DomainEventEmitter,
    private readonly queryBus: QueryBus,
  ) {}

  async execute(command: AssignCaptainCommand): Promise<void> {
    const { flightId, actor, captainId } = command;
    const flight = await this.flightsRepository.load(flightId);

    const captain = await this.queryBus.execute(
      new GetUserByIdQuery(captainId),
    );
    assertMayCaptain(captain.role === UserRole.CabinCrew);

    flight.assignCaptain(flightActorFor(actor), captainId);

    await this.flightsRepository.save(flight);
    await this.domainEvents.emitRecordedAsync(flight);
  }
}
