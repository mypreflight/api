import { Logger } from '@nestjs/common';
import {
  Command,
  CommandBus,
  CommandHandler,
  ICommandHandler,
} from '@nestjs/cqrs';
import { DomainEventEmitter } from '../../../../../core/domain/events/domain-event-emitter';
import { OsmDataWasImportedEvent } from '../../../../../core/domain/events/dto/airport.event';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { OsmAirportDataService } from '../../../infra/service/osm-airport-data.service';
import { toOsmPullFailure } from '../../../model/mapper/osm-pull.mapper';
import {
  OSM_UPDATE_HOLD_SECONDS,
  OsmUpdateClaim,
} from '../../../model/osm-update.model';
import { mayReadAgain } from '../../../model/policy/osm-upgrade.policy';
import { ImportAirportOsmDataCommand } from './import-airport-osm-data.command';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import { AirportDataChangeKind } from '../../../model/airport-data-change.model';

/**
 * One attempt to import OpenStreetMap's data into an airport that awaits it:
 * the airport named, or with none named the one that has waited longest.
 */
export class RunAirportOsmUpdateCommand extends Command<void> {
  constructor(public readonly airportId: string | null) {
    super();
  }
}

/**
 * Reads OpenStreetMap afresh and applies every added and updated record, as an
 * unreviewed push. A failed read is recorded on the airport; while OpenStreetMap
 * is unavailable the airport keeps waiting, for up to three attempts in all.
 */
@CommandHandler(RunAirportOsmUpdateCommand)
export class RunAirportOsmUpdateHandler implements ICommandHandler<RunAirportOsmUpdateCommand> {
  private readonly logger = new Logger(RunAirportOsmUpdateHandler.name);

  constructor(
    private readonly airports: AirportsRepository,
    private readonly osmAirportData: OsmAirportDataService,
    private readonly commandBus: CommandBus,
    private readonly eventEmitter: DomainEventEmitter,
    private readonly dataChanges: AirportDataChangesRepository,
  ) {}

  async execute(command: RunAirportOsmUpdateCommand): Promise<void> {
    const claim = await this.claim(command.airportId);

    if (claim === null) {
      return;
    }

    const { airportId, icaoCode, attempt } = claim;

    try {
      await this.osmAirportData.pull(
        airportId,
        icaoCode,
        new Date().toISOString(),
      );
      await this.commandBus.execute(new ImportAirportOsmDataCommand(airportId));
    } catch (error) {
      const failure = toOsmPullFailure(error);
      const again = mayReadAgain(failure, attempt);

      this.logger.warn(
        `Attempt ${attempt} to import OpenStreetMap data into ${icaoCode} failed` +
          `${again ? ', trying again later' : ''}: ${getErrorMessage(error)}`,
      );

      await this.airports.recordOsmUpdateFailure(
        airportId,
        failure.reason,
        again,
      );
      await this.dataChanges.recordFailedImport(
        airportId,
        { kind: AirportDataChangeKind.OsmImport, changedById: null },
        failure.reason,
      );

      return;
    }

    await this.airports.finishOsmUpdate(airportId);
    this.eventEmitter.emit(new OsmDataWasImportedEvent({ airportId }));
  }

  private claim(airportId: string | null): Promise<OsmUpdateClaim | null> {
    return airportId === null
      ? this.airports.claimNextOsmUpdate(OSM_UPDATE_HOLD_SECONDS)
      : this.airports.claimOsmUpdate(airportId, OSM_UPDATE_HOLD_SECONDS);
  }
}
