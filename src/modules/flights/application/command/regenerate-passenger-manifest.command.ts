import {
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import { LoadsheetKind } from '../../model/loadsheet.model';
import { PassengerManifestWasRegeneratedEvent } from '../../../../core/domain/events/dto/flight.events';
import { FlightEventScope } from '../../model/event.model';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import {
  assertCanUpdatePreliminaryLoadsheet,
  assertPreliminaryLoadsheetToRegenerate,
} from '../../model/policy/loadsheet.policy';
import { seatedInCabin } from '../../model/calculation/loadsheet.calculation';
import { GetSeatCapacityQuery } from '../../../manifest/application/query/get-seat-capacity.query';
import { CabinCapacity } from '../../../cabin-layouts/model/cabin-capacity.model';
import { GetCurrentLoadsheetQuery } from '../query/get-current-loadsheet.query';
import { GetFlightQuery } from '../query/get-flight.query';
import { GenerateFlightManifestCommand } from '../../../manifest/application/command/generate-flight-manifest.command';
import { GetSeatingSplitQuery } from '../../../manifest/application/query/get-seating-split.query';
import { RecordLoadsheetCabinSplitCommand } from './record-loadsheet-cabin-split.command';
import { AirportType } from '../../../airports/model/airport.model';
import { IssueNotocCommand } from '../../../manifest/application/command/issue-notoc.command';
import { NotocStageName } from '../../../manifest/model/notoc.model';
import { notocHeaderContextOf } from '../../../manifest/model/mapper/notoc-header.mapper';

export class RegeneratePassengerManifestCommand {
  constructor(
    public readonly flightId: string,
    public readonly initiatorId: string,
  ) {}
}

@CommandHandler(RegeneratePassengerManifestCommand)
export class RegeneratePassengerManifestHandler implements ICommandHandler<RegeneratePassengerManifestCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: RegeneratePassengerManifestCommand): Promise<void> {
    const { flightId, initiatorId } = command;
    const details = await this.queryBus.execute(new GetFlightQuery(flightId));

    assertCanUpdatePreliminaryLoadsheet(details.status);

    const currentQuery = new GetCurrentLoadsheetQuery(
      flightId,
      LoadsheetKind.Preliminary,
    );
    const current = await this.queryBus.execute(currentQuery);

    assertPreliminaryLoadsheetToRegenerate(current);

    const capacityQuery = new GetSeatCapacityQuery(details.aircraft.id);
    const capacity: CabinCapacity | null =
      await this.queryBus.execute(capacityQuery);
    const seated = seatedInCabin(current, capacity);

    const generateManifest = new GenerateFlightManifestCommand(
      flightId,
      details.aircraft.id,
      details.operator.id,
      seated.passengers,
      seated.passengersByCabin,
    );
    await this.commandBus.execute(generateManifest);

    if (
      !current.passengersByCabin &&
      seated.passengers === current.passengers
    ) {
      const splitQuery = new GetSeatingSplitQuery(flightId, current.passengers);
      const split = await this.queryBus.execute(splitQuery);

      if (split) {
        const recordSplit = new RecordLoadsheetCabinSplitCommand(
          current.id,
          split,
        );
        await this.commandBus.execute(recordSplit);
      }
    }

    const departure = details.airports.find(
      (airport) => airport.type === AirportType.Departure,
    );
    const arrival = details.airports.find(
      (airport) => airport.type === AirportType.Destination,
    );

    if (departure && arrival) {
      const issueNotoc = new IssueNotocCommand(
        flightId,
        NotocStageName.Preliminary,
        arrival.iataCode,
        new Date(),
        notocHeaderContextOf(details, departure),
      );
      await this.commandBus.execute(issueNotoc);
    }

    await this.domainEvents.emitAsync(
      new PassengerManifestWasRegeneratedEvent({
        flightId,
        scope: FlightEventScope.Operations,
        actorId: initiatorId,
      }),
    );
  }
}
