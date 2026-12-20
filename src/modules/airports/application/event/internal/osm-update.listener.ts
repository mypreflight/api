import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { OnEvent } from '@nestjs/event-emitter';
import {
  AirportEventType,
  OsmUpdateWasRequestedEvent,
} from '../../../../../core/domain/events/dto/airport.event';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { RunAirportOsmUpdateCommand } from '../../command/osm/run-airport-osm-update.command';

/**
 * Makes the first attempt after the request that created the airport has been
 * answered, which is why it is emitted with `emit`, never `emitAsync`. Later
 * attempts are the scheduler's.
 */
@Injectable()
export class OsmUpdateListener {
  private readonly logger = new Logger(OsmUpdateListener.name);

  constructor(private readonly commandBus: CommandBus) {}

  @OnEvent(AirportEventType.OsmUpdateWasRequested)
  async onOsmUpdateWasRequested(
    event: OsmUpdateWasRequestedEvent,
  ): Promise<void> {
    const { airportId } = event.payload;

    try {
      await this.commandBus.execute(new RunAirportOsmUpdateCommand(airportId));
    } catch (error) {
      this.logger.error(
        `The OpenStreetMap import into airport ${airportId} stopped: ${getErrorMessage(error)}`,
      );
    }
  }
}
