import { Logger } from '@nestjs/common';
import {
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { FlightEventScope } from '../../../../core/domain/events/dto/flight.events';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { GetFlightQuery } from '../query/get-flight.query';
import { GetUserGsxSettingsQuery } from '../../../users/application/query/get-user-gsx-settings.query';
import { ListParkingPositionsByAirportQuery } from '../../../airports/application/query/parking-position/list-parking-positions-by-airport.query';
import { ProposeChangeFromGsxCommand } from '../../../change-requests/application/command/propose-change-from-gsx.command';
import { ChangeRequestResource } from '../../../change-requests/model/change-request.model';
import {
  matchGsxStand,
  standCoordinatesFromGsx,
} from '../../model/calculation/gsx-stand.calculation';
import { standAttributesFromGsx } from '../../model/mapper/gsx-stand.mapper';
import {
  GsxStandAttributes,
  NamedStand,
  ParkedStandReport,
} from '../../model/gsx-stand.model';
import {
  assertCanAutomateWithGsx,
  assertCanReportParkedStand,
} from '../../model/policy/ground-handling.policy';

export class ReportParkedStandCommand {
  constructor(
    public readonly flightId: string,
    public readonly reporterId: string,
    public readonly report: ParkedStandReport,
  ) {}
}

@CommandHandler(ReportParkedStandCommand)
export class ReportParkedStandHandler implements ICommandHandler<ReportParkedStandCommand> {
  private readonly logger = new Logger(ReportParkedStandHandler.name);

  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
    private readonly flightsRepository: FlightsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: ReportParkedStandCommand): Promise<void> {
    const { flightId, reporterId, report } = command;
    const flight = await this.flightsRepository.load(flightId);

    assertCanReportParkedStand(flight.status, flight.captainId === reporterId);

    const settingsQuery = new GetUserGsxSettingsQuery(reporterId);
    const settings = await this.queryBus.execute(settingsQuery);

    assertCanAutomateWithGsx(settings.integrationEnabled);

    const flightQuery = new GetFlightQuery(flightId);
    const { airports } = await this.queryBus.execute(flightQuery);
    const airport = airports.find(
      (candidate) =>
        candidate.icaoCode.toUpperCase() ===
        report.airportIcaoCode.toUpperCase(),
    );

    if (!airport) {
      return;
    }

    const awaitsStand = flight.awaitsParkingPositionFromGsx(airport.id);
    const isParked = flight.isParkedAt(airport.id);

    if (!awaitsStand && !isParked) {
      return;
    }

    const standsQuery = new ListParkingPositionsByAirportQuery(airport.id);
    const stands = await this.queryBus.execute(standsQuery);
    const stand = matchGsxStand(report.parking, stands);

    if (stand === null) {
      this.logger.log(
        `GSX parked flight ${flightId} at "${report.parking}", which matches no single stand at ${airport.icaoCode}`,
      );

      return;
    }

    if (awaitsStand) {
      await this.fill(flightId, reporterId, airport.id, stand.id);
    }

    if (isParked) {
      await this.propose(flightId, stand, report);
    }
  }

  private async fill(
    flightId: string,
    reporterId: string,
    airportId: string,
    parkingPositionId: string,
  ): Promise<void> {
    const flight = await this.flightsRepository.load(flightId);

    flight.fillParkingPositionFromGsx(
      { id: reporterId, scope: FlightEventScope.User },
      airportId,
      parkingPositionId,
    );

    await this.flightsRepository.save(flight);
    await this.domainEvents.emitRecordedAsync(flight);
  }

  private async propose(
    flightId: string,
    stand: NamedStand,
    report: ParkedStandReport,
  ): Promise<void> {
    const changes: GsxStandAttributes = standAttributesFromGsx(
      report.gateProperties,
    );
    const coordinates = standCoordinatesFromGsx(
      stand.coordinates ?? null,
      report.position,
    );

    if (coordinates !== null) {
      changes.coordinates = coordinates;
    }

    if (Object.keys(changes).length === 0) {
      return;
    }

    const command = new ProposeChangeFromGsxCommand(
      ChangeRequestResource.parkingPosition,
      stand.id,
      changes,
    );

    try {
      await this.commandBus.execute(command);
    } catch (error) {
      this.logger.error(
        `GSX's notes on stand ${stand.id}, reported for flight ${flightId}, could not be proposed`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
