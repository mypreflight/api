import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { OnEvent } from '@nestjs/event-emitter';
import {
  AirportEventType,
  OsmDataWasImportedEvent,
} from '../../../../../core/domain/events/dto/airport.event';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { AssignPlannedRunwaysAtAirportCommand } from '../../command/assign-planned-runways-at-airport.command';

/** An airport that has just received its runways from OpenStreetMap. */
@Injectable()
export class AirportOsmImportListener {
  private readonly logger = new Logger(AirportOsmImportListener.name);

  constructor(private readonly commandBus: CommandBus) {}

  @OnEvent(AirportEventType.OsmDataWasImported)
  async onOsmDataWasImported(event: OsmDataWasImportedEvent): Promise<void> {
    const { airportId } = event.payload;

    try {
      await this.commandBus.execute(
        new AssignPlannedRunwaysAtAirportCommand(airportId),
      );
    } catch (error) {
      this.logger.warn(
        `Could not assign planned runways at airport ${airportId}: ${getErrorMessage(error)}`,
      );
    }
  }
}
