import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CommandBus } from '@nestjs/cqrs';
import {
  FlightEventType,
  PlanAirportsWereCreatedEvent,
  PlannedRunwayDesignator,
} from '../../../../../core/domain/events/dto/flight.events';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { ImportAirportOsmDataCommand } from '../../../../airports/application/command/osm/import-airport-osm-data.command';
import { AssignPlannedRunwaysCommand } from '../../command/assign-planned-runways.command';

@Injectable()
export class EnrichCreatedAirportsListener {
  private readonly logger = new Logger(EnrichCreatedAirportsListener.name);

  constructor(private readonly commandBus: CommandBus) {}

  @OnEvent(FlightEventType.PlanAirportsWereCreated)
  async onPlanAirportsWereCreated(
    event: PlanAirportsWereCreatedEvent,
  ): Promise<void> {
    const { flightId, airportIds, departureRunway, arrivalRunway } =
      event.payload;

    const runwayAirportIds = new Set(
      [departureRunway, arrivalRunway]
        .filter((runway): runway is PlannedRunwayDesignator => runway !== null)
        .map((runway) => runway.airportId),
    );

    for (const airportId of airportIds) {
      if (runwayAirportIds.has(airportId)) {
        await this.importOsmData(airportId);
      }
    }

    await this.assignPlannedRunways(flightId, departureRunway, arrivalRunway);

    for (const airportId of airportIds) {
      if (!runwayAirportIds.has(airportId)) {
        await this.importOsmData(airportId);
      }
    }
  }

  private async importOsmData(airportId: string): Promise<void> {
    try {
      const command = new ImportAirportOsmDataCommand(airportId);
      await this.commandBus.execute(command);
    } catch (error) {
      this.logger.warn(
        `Could not import OpenStreetMap data into airport ${airportId}: ${getErrorMessage(error)}`,
      );
    }
  }

  private async assignPlannedRunways(
    flightId: string,
    departureRunway: PlannedRunwayDesignator | null,
    arrivalRunway: PlannedRunwayDesignator | null,
  ): Promise<void> {
    if (departureRunway === null && arrivalRunway === null) {
      return;
    }

    try {
      const command = new AssignPlannedRunwaysCommand(
        flightId,
        departureRunway,
        arrivalRunway,
      );
      await this.commandBus.execute(command);
    } catch (error) {
      this.logger.warn(
        `Could not assign the planned runways of flight ${flightId}: ${getErrorMessage(error)}`,
      );
    }
  }
}
