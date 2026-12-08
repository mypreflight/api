import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { PlannedRunwayDesignator } from '../../../../core/domain/events/dto/flight.events';
import { GetRunwayByDesignatorQuery } from '../../../airports/application/query/runway/get-runway-by-designator.query';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { PlannedRunways } from '../../model/flight.model';

export class AssignPlannedRunwaysCommand {
  constructor(
    public readonly flightId: string,
    public readonly departure: PlannedRunwayDesignator | null,
    public readonly arrival: PlannedRunwayDesignator | null,
  ) {}
}

@CommandHandler(AssignPlannedRunwaysCommand)
export class AssignPlannedRunwaysHandler implements ICommandHandler<AssignPlannedRunwaysCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly flightsRepository: FlightsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: AssignPlannedRunwaysCommand): Promise<void> {
    const { flightId, departure, arrival } = command;

    const runways: PlannedRunways = {
      departureRunwayId: await this.resolve(departure),
      arrivalRunwayId: await this.resolve(arrival),
    };

    if (
      runways.departureRunwayId === null &&
      runways.arrivalRunwayId === null
    ) {
      return;
    }

    const flight = await this.flightsRepository.load(flightId);

    flight.assignPlannedRunways(runways);

    await this.flightsRepository.save(flight);
    await this.domainEvents.emitRecordedAsync(flight);
  }

  private async resolve(
    planned: PlannedRunwayDesignator | null,
  ): Promise<string | null> {
    if (planned === null) {
      return null;
    }

    const query = new GetRunwayByDesignatorQuery(
      planned.airportId,
      planned.designator,
    );

    return this.queryBus.execute(query);
  }
}
