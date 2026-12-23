import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { OnEvent } from '@nestjs/event-emitter';
import {
  AirportEventType,
  OsmDataWasImportedEvent,
  OsmUpdateWasRequestedEvent,
} from '../../../../../core/domain/events/dto/airport.event';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { OsmPullKind } from '../../../model/osm-pull.model';
import { RunAirportOsmUpdateCommand } from '../../command/osm/run-airport-osm-update.command';
import { StartAirportOsmPullCommand } from '../../command/osm/start-airport-osm-pull.command';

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

  /** The airport stands on its own by now, so a failure here costs it nothing. */
  @OnEvent(AirportEventType.OsmDataWasImported)
  async onOsmDataWasImported(event: OsmDataWasImportedEvent): Promise<void> {
    const { airportId } = event.payload;

    try {
      const command = new StartAirportOsmPullCommand(
        airportId,
        OsmPullKind.GroundDetail,
        null,
      );
      await this.commandBus.execute(command);
    } catch (error) {
      this.logger.error(
        `The ground detail import into airport ${airportId} did not start: ${getErrorMessage(error)}`,
      );
    }
  }
}
