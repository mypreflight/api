import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler, QueryBus } from '@nestjs/cqrs';
import { DomainEventEmitter } from '../../../../core/domain/events/domain-event-emitter';
import { FlightEventScope } from '../../../../core/domain/events/dto/flight.events';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import { GetFlightQuery } from '../query/get-flight.query';
import { GetUserGsxSettingsQuery } from '../../../users/application/query/get-user-gsx-settings.query';
import { ListParkingPositionsByAirportQuery } from '../../../airports/application/query/parking-position/list-parking-positions-by-airport.query';
import { matchGsxStand } from '../../model/calculation/gsx-stand.calculation';
import {
  assertCanAutomateWithGsx,
  assertCanReportParkedStand,
} from '../../model/policy/ground-handling.policy';

export class ReportParkedStandCommand {
  constructor(
    public readonly flightId: string,
    public readonly reporterId: string,
    public readonly airportIcaoCode: string,
    public readonly parking: string,
  ) {}
}

@CommandHandler(ReportParkedStandCommand)
export class ReportParkedStandHandler implements ICommandHandler<ReportParkedStandCommand> {
  private readonly logger = new Logger(ReportParkedStandHandler.name);

  constructor(
    private readonly queryBus: QueryBus,
    private readonly flightsRepository: FlightsRepository,
    private readonly domainEvents: DomainEventEmitter,
  ) {}

  async execute(command: ReportParkedStandCommand): Promise<void> {
    const { flightId, reporterId, airportIcaoCode, parking } = command;
    const flight = await this.flightsRepository.load(flightId);

    assertCanReportParkedStand(flight.status, flight.captainId === reporterId);

    const settingsQuery = new GetUserGsxSettingsQuery(reporterId);
    const settings = await this.queryBus.execute(settingsQuery);

    assertCanAutomateWithGsx(settings.integrationEnabled);

    const flightQuery = new GetFlightQuery(flightId);
    const { airports } = await this.queryBus.execute(flightQuery);
    const airport = airports.find(
      (candidate) =>
        candidate.icaoCode.toUpperCase() === airportIcaoCode.toUpperCase(),
    );

    if (!airport || !flight.awaitsParkingPositionFromGsx(airport.id)) {
      return;
    }

    const standsQuery = new ListParkingPositionsByAirportQuery(airport.id);
    const stands = await this.queryBus.execute(standsQuery);
    const stand = matchGsxStand(parking, stands);

    if (stand === null) {
      this.logger.log(
        `GSX parked flight ${flightId} at "${parking}", which matches no single stand at ${airport.icaoCode}`,
      );

      return;
    }

    const current = await this.flightsRepository.load(flightId);

    current.fillParkingPositionFromGsx(
      { id: reporterId, scope: FlightEventScope.User },
      airport.id,
      stand.id,
    );

    await this.flightsRepository.save(current);
    await this.domainEvents.emitRecordedAsync(current);
  }
}
