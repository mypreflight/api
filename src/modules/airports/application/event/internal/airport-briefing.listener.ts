import { Injectable, Logger } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { OnEvent } from '@nestjs/event-emitter';
import {
  AirportEventType,
  AirportWasCreatedEvent,
  OsmDataWasImportedEvent,
} from '../../../../../core/domain/events/dto/airport.event';
import { ScheduledJobs } from '../../../../../core/scheduling/scheduled-jobs.service';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import {
  FAA_READ_JOB,
  FAA_READ_SPACING_SECONDS,
  ICAO_CODE,
} from '../../../model/notam-feed.model';
import { LoadAirportNotamsCommand } from '../../command/notam/load-airport-notams.command';
import { ReadNotamChangesCommand } from '../../command/notam/read-notam-changes.command';
import { RefreshWeatherCommand } from '../../command/weather/refresh-weather.command';

/**
 * Brings NOTAMs and weather without holding up the request behind the event,
 * which is why these are emitted with `emit`, never `emitAsync`. A NOTAM read
 * the FAA doesn't allow yet is left to the scheduler, which makes it next.
 */
@Injectable()
export class AirportBriefingListener {
  private readonly logger = new Logger(AirportBriefingListener.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly scheduledJobs: ScheduledJobs,
  ) {}

  /**
   * Only a flight plan's airport is worth one of the FAA's rationed reads. Any
   * other gets its NOTAMs with the daily load, which brings every airport's.
   */
  @OnEvent(AirportEventType.AirportWasCreated)
  async onAirportWasCreated(event: AirportWasCreatedEvent): Promise<void> {
    const { airportId, icaoCode, isFromFlightPlan } = event.payload;

    await Promise.all([
      this.refreshWeather(airportId),
      isFromFlightPlan && ICAO_CODE.test(icaoCode)
        ? this.readFaa(new LoadAirportNotamsCommand(airportId))
        : null,
    ]);
  }

  /** An ATIS names runways, and the airport had none until now. */
  @OnEvent(AirportEventType.OsmDataWasImported)
  async onOsmDataWasImported(event: OsmDataWasImportedEvent): Promise<void> {
    await this.refreshWeather(event.payload.airportId);
  }

  @OnEvent(AirportEventType.NotamRefreshWasRequested)
  async onNotamRefreshWasRequested(): Promise<void> {
    await this.readFaa(new ReadNotamChangesCommand());
  }

  private async refreshWeather(airportId: string): Promise<void> {
    try {
      await this.commandBus.execute(new RefreshWeatherCommand([airportId]));
    } catch (error) {
      this.logger.error(
        `Could not fetch the weather at airport ${airportId}: ${getErrorMessage(error)}`,
      );
    }
  }

  private async readFaa(
    command: LoadAirportNotamsCommand | ReadNotamChangesCommand,
  ): Promise<void> {
    try {
      await this.scheduledJobs.runExclusively(
        FAA_READ_JOB,
        FAA_READ_SPACING_SECONDS,
        () => this.commandBus.execute(command),
      );
    } catch (error) {
      this.logger.error(`Could not read NOTAMs: ${getErrorMessage(error)}`);
    }
  }
}
