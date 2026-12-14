import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import { LoadsheetKind } from '../../model/loadsheet.model';
import { PreliminaryLoadsheetWasUpdatedEvent } from '../../../../core/domain/events/dto/flight.events';
import { FlightEventScope } from '../../model/event.model';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import {
  assertCanUpdatePreliminaryLoadsheet,
  assertPreliminaryLoadsheetToRegenerate,
} from '../../model/policy/loadsheet.policy';
import { regeneratedLoadsheet } from '../../model/calculation/loadsheet.calculation';
import { GetSeatCapacityQuery } from '../../../manifest/application/query/get-seat-capacity.query';
import { CabinCapacity } from '../../../cabin-layouts/model/cabin-capacity.model';
import { GetCurrentLoadsheetQuery } from '../query/get-current-loadsheet.query';

export class RegeneratePreliminaryLoadsheetCommand {
  constructor(
    public readonly flightId: string,
    public readonly initiatorId: string,
  ) {}
}

@CommandHandler(RegeneratePreliminaryLoadsheetCommand)
export class RegeneratePreliminaryLoadsheetHandler implements ICommandHandler<RegeneratePreliminaryLoadsheetCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly flightsRepository: FlightsRepository,
    private readonly loadsheetsRepository: FlightLoadsheetsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: RegeneratePreliminaryLoadsheetCommand): Promise<void> {
    const { flightId, initiatorId } = command;
    const flight = await this.flightsRepository.load(flightId);

    assertCanUpdatePreliminaryLoadsheet(flight.status);

    const currentQuery = new GetCurrentLoadsheetQuery(
      flightId,
      LoadsheetKind.Preliminary,
    );
    const current = await this.queryBus.execute(currentQuery);

    assertPreliminaryLoadsheetToRegenerate(current);

    const capacityQuery = new GetSeatCapacityQuery(flight.aircraftId);
    const capacity: CabinCapacity | null =
      await this.queryBus.execute(capacityQuery);

    await this.loadsheetsRepository.issuePreliminary(
      flightId,
      regeneratedLoadsheet(current, capacity),
      initiatorId,
    );
    await this.domainEvents.emitAsync(
      new PreliminaryLoadsheetWasUpdatedEvent({
        flightId,
        scope: FlightEventScope.Operations,
        actorId: initiatorId,
      }),
    );
  }
}
