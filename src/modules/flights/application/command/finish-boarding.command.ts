import {
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import { GetFlightQuery } from '../query/get-flight.query';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { FlightLoadsheetsRepository } from '../../infra/database/repository/flight-loadsheets.repository';
import { FlightEventScope } from '../../model/event.model';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { FlightLoadsheet, Loadsheet } from '../../model/loadsheet.model';
import {
  assertAcceptableAsFinal,
  assertFinalLoadsheetAvailable,
  assertFuelBreakdownConsistent,
  assertPassengerBreakdownConsistent,
  assertPayloadAccountsForLoad,
} from '../../model/policy/loadsheet.policy';
import { withPlannedPassengerMass } from '../../model/calculation/loadsheet.calculation';
import { ReconcileFlightManifestCommand } from '../../../manifest/application/command/reconcile-flight-manifest.command';
import { ReconcileFlightCargoManifestCommand } from '../../../manifest/application/command/reconcile-flight-cargo-manifest.command';
import { AirportType } from '../../../airports/model/airport.model';
import { scheduledFlightHours } from '../../model/calculation/timesheet.calculation';
import { IssueNotocCommand } from '../../../manifest/application/command/issue-notoc.command';
import { notocHeaderContextOf } from '../../../manifest/model/mapper/notoc-header.mapper';
import { AcknowledgeNotocCommand } from '../../../manifest/application/command/acknowledge-notoc.command';
import { NotocStageName } from '../../../manifest/model/notoc.model';
import { GetCurrentLoadsheetQuery } from '../query/get-current-loadsheet.query';
import { GetSeatingSplitQuery } from '../../../manifest/application/query/get-seating-split.query';
import { GetFlightSeatCapacityQuery } from '../../../manifest/application/query/get-flight-seat-capacity.query';

export class FinishBoardingCommand {
  constructor(
    public readonly flightId: string,
    public readonly initiatorId: string,
    public readonly finalLoadsheet: Loadsheet | null,
  ) {}
}

@CommandHandler(FinishBoardingCommand)
export class FinishBoardingHandler implements ICommandHandler<FinishBoardingCommand> {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly flightsRepository: FlightsRepository,
    private readonly loadsheetsRepository: FlightLoadsheetsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: FinishBoardingCommand): Promise<void> {
    const { flightId, initiatorId, finalLoadsheet } = command;
    const flight = await this.flightsRepository.load(flightId);

    flight.finishBoarding({ id: initiatorId, scope: FlightEventScope.User });

    const currentQuery = new GetCurrentLoadsheetQuery(flightId);
    const current = await this.queryBus.execute(currentQuery);

    if (finalLoadsheet === null) {
      const accepted = await this.acceptable(flightId, current);
      const settled = await this.settle(flightId, initiatorId, accepted);

      if (settled.passengersByCabin) {
        await this.loadsheetsRepository.recordCabinSplit(
          accepted.id,
          settled.passengersByCabin,
        );
      }

      await this.loadsheetsRepository.markFinal(accepted.id);
    } else {
      const edited = withPlannedPassengerMass(
        finalLoadsheet,
        current?.passengerMass,
      );
      const settled = await this.settle(flightId, initiatorId, edited);

      await this.loadsheetsRepository.issueFinal(
        flightId,
        settled,
        initiatorId,
      );
    }

    await this.flightsRepository.save(flight);
    this.domainEvents.emitRecorded(flight);
  }

  private async acceptable(
    flightId: string,
    current: FlightLoadsheet | null,
  ): Promise<FlightLoadsheet> {
    assertFinalLoadsheetAvailable(current);

    const capacityQuery = new GetFlightSeatCapacityQuery(flightId);
    const capacity = await this.queryBus.execute(capacityQuery);

    assertAcceptableAsFinal(current, capacity);

    return current;
  }

  private async settle(
    flightId: string,
    initiatorId: string,
    planned: Loadsheet,
  ): Promise<Loadsheet> {
    assertFuelBreakdownConsistent(planned);
    assertPassengerBreakdownConsistent(planned);
    assertPayloadAccountsForLoad(planned);

    const settled = await this.withSeatingSplit(flightId, planned);

    const reconcileManifest = new ReconcileFlightManifestCommand(
      flightId,
      settled.passengers,
      settled.passengersByCabin,
    );
    await this.commandBus.execute(reconcileManifest);

    const query = new GetFlightQuery(flightId);
    const details = await this.queryBus.execute(query);

    const departure = details.airports.find(
      (airport) => airport.type === AirportType.Departure,
    );
    const arrival = details.airports.find(
      (airport) => airport.type === AirportType.Destination,
    );

    if (departure && arrival) {
      const reconcileCargoManifest = new ReconcileFlightCargoManifestCommand(
        flightId,
        details.aircraft.id,
        details.operator.iataCode,
        planned.cargo,
        planned.passengers,
        {
          iataCode: departure.iataCode,
          country: departure.country.code,
          continent: departure.continent,
        },
        {
          iataCode: arrival.iataCode,
          country: arrival.country.code,
          continent: arrival.continent,
        },
        details.timesheet.scheduled?.offBlockTime
          ? new Date(details.timesheet.scheduled.offBlockTime)
          : new Date(),
        scheduledFlightHours(details.timesheet.scheduled),
      );
      await this.commandBus.execute(reconcileCargoManifest);

      const issuedAt = new Date();
      const issueNotoc = new IssueNotocCommand(
        flightId,
        NotocStageName.Final,
        arrival.iataCode,
        issuedAt,
        notocHeaderContextOf(details, departure),
      );
      await this.commandBus.execute(issueNotoc);

      const acknowledgeNotoc = new AcknowledgeNotocCommand(
        flightId,
        NotocStageName.Final,
        initiatorId,
        issuedAt,
      );
      await this.commandBus.execute(acknowledgeNotoc);
    }

    return settled;
  }

  private async withSeatingSplit(
    flightId: string,
    loadsheet: Loadsheet,
  ): Promise<Loadsheet> {
    if (loadsheet.passengersByCabin) {
      return loadsheet;
    }

    const splitQuery = new GetSeatingSplitQuery(flightId, loadsheet.passengers);
    const split = await this.queryBus.execute(splitQuery);

    return split ? { ...loadsheet, passengersByCabin: split } : loadsheet;
  }
}
