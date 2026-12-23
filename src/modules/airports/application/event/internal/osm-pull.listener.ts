import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { OnEvent } from '@nestjs/event-emitter';
import {
  AirportEventType,
  OsmPullWasStartedEvent,
} from '../../../../../core/domain/events/dto/airport.event';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { RunAirportOsmPullCommand } from '../../command/osm/run-airport-osm-pull.command';

/**
 * Runs the pull after the request that started it has been answered, which is
 * why the start command emits the event with `emit`, never `emitAsync`.
 */
@Injectable()
export class OsmPullListener {
  private readonly logger = new Logger(OsmPullListener.name);

  constructor(private readonly commandBus: CommandBus) {}

  @OnEvent(AirportEventType.OsmPullWasStarted)
  async onOsmPullWasStarted(event: OsmPullWasStartedEvent): Promise<void> {
    const { airportId, icaoCode, kind, startedAt, startedById } = event.payload;

    try {
      const command = new RunAirportOsmPullCommand(
        airportId,
        icaoCode,
        kind,
        startedAt,
        startedById,
      );
      await this.commandBus.execute(command);
    } catch (error) {
      this.logger.error(
        `The OpenStreetMap pull of ${icaoCode} stopped: ${getErrorMessage(error)}`,
      );
    }
  }
}
