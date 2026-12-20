import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  FlightEventType,
  PreliminaryLoadsheetWasUpdatedEvent,
  ReplacementFlightWasScheduledEvent,
} from '../../../../../core/domain/events/dto/flight.events';
import { GetFlightQuery } from '../../../../flights/application/query/get-flight.query';
import { ListFlightLoadsheetsQuery } from '../../../../flights/application/query/list-flight-loadsheets.query';
import { GetFlightManifestContextQuery } from '../../../../flights/application/query/get-flight-manifest-context.query';
import { manifestRedraws } from '../../../../flights/model/calculation/flight-plan-revision.calculation';
import { AirportType } from '../../../../airports/model/airport.model';
import { scheduledFlightHours } from '../../../../flights/model/calculation/timesheet.calculation';
import { RecordLoadsheetCabinSplitCommand } from '../../../../flights/application/command/record-loadsheet-cabin-split.command';
import { GenerateFlightManifestCommand } from '../../command/generate-flight-manifest.command';
import { GenerateFlightCargoManifestCommand } from '../../command/generate-flight-cargo-manifest.command';
import { IssueNotocCommand } from '../../command/issue-notoc.command';
import { notocHeaderContextOf } from '../../../model/mapper/notoc-header.mapper';
import { NotocStageName } from '../../../model/notoc.model';
import { FlightsWithNotocQuery } from '../../query/has-flight-notoc.query';
import { GetSeatingSplitQuery } from '../../query/get-seating-split.query';
import { isSeatMapFetchError } from '../../../../../core/provider/aerolopa/error/aerolopa.error';

@Injectable()
export class GenerateManifestsListener {
  private readonly logger = new Logger(GenerateManifestsListener.name);

  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  @OnEvent(FlightEventType.PreliminaryLoadsheetWasUpdated, {
    suppressErrors: false,
  })
  @OnEvent(FlightEventType.ReplacementFlightWasScheduled, {
    suppressErrors: false,
  })
  async onPreliminaryLoadsheetWasUpdated(
    event:
      | PreliminaryLoadsheetWasUpdatedEvent
      | ReplacementFlightWasScheduledEvent,
  ): Promise<void> {
    const flightQuery = new GetFlightQuery(event.payload.flightId);
    const flight = await this.queryBus.execute(flightQuery);
    const loadsheetsQuery = new ListFlightLoadsheetsQuery(
      event.payload.flightId,
    );
    const loadsheets = await this.queryBus.execute(loadsheetsQuery);
    const loadsheet = loadsheets.at(-1);

    if (!loadsheet) {
      return;
    }

    const previous =
      event instanceof ReplacementFlightWasScheduledEvent
        ? null
        : (loadsheets.at(-2) ?? null);
    const redraws = manifestRedraws(previous, loadsheet);
    const manifestContext = await this.queryBus.execute(
      new GetFlightManifestContextQuery(flight.id),
    );

    if (redraws.passengerList || manifestContext.manifestRevision === 0) {
      const generateManifest = new GenerateFlightManifestCommand(
        flight.id,
        flight.aircraft.id,
        flight.operator.id,
        loadsheet.passengers,
        loadsheet.passengersByCabin,
      );
      await this.generatePassengerManifest(generateManifest);
    }

    if (!loadsheet.passengersByCabin) {
      const splitQuery = new GetSeatingSplitQuery(
        flight.id,
        loadsheet.passengers,
      );
      const split = await this.queryBus.execute(splitQuery);

      if (split) {
        const recordSplit = new RecordLoadsheetCabinSplitCommand(
          loadsheet.id,
          split,
        );
        await this.commandBus.execute(recordSplit);
      }
    }

    const departure = flight.airports.find(
      (airport) => airport.type === AirportType.Departure,
    );
    const arrival = flight.airports.find(
      (airport) => airport.type === AirportType.Destination,
    );

    if (!departure || !arrival) {
      return;
    }

    if (!redraws.cargoManifest && (await this.hasCargoManifest(flight.id))) {
      return;
    }

    const generateCargoManifest = new GenerateFlightCargoManifestCommand(
      flight.id,
      flight.aircraft.id,
      flight.operator.iataCode,
      loadsheet.cargo,
      loadsheet.passengers,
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
      flight.timesheet.scheduled?.offBlockTime
        ? new Date(flight.timesheet.scheduled.offBlockTime)
        : new Date(),
      scheduledFlightHours(flight.timesheet.scheduled),
      loadsheet.payload,
      loadsheet.passengersByCabin ?? null,
    );
    await this.commandBus.execute(generateCargoManifest);

    const issueNotoc = new IssueNotocCommand(
      flight.id,
      NotocStageName.Preliminary,
      arrival.iataCode,
      new Date(),
      notocHeaderContextOf(flight, departure),
    );
    await this.commandBus.execute(issueNotoc);
  }

  private async generatePassengerManifest(
    command: GenerateFlightManifestCommand,
  ): Promise<void> {
    try {
      await this.commandBus.execute(command);
    } catch (error) {
      if (!isSeatMapFetchError(error)) {
        throw error;
      }

      this.logger.warn(
        `Flight ${command.flightId} keeps no passenger manifest: the seat map of its cabin layout could not be fetched (${error.constructor.name}).`,
      );
    }
  }

  private async hasCargoManifest(flightId: string): Promise<boolean> {
    const flights = await this.queryBus.execute(
      new FlightsWithNotocQuery([flightId]),
    );

    return flights.has(flightId);
  }
}
