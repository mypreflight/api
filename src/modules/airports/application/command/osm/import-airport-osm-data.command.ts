import { Logger } from '@nestjs/common';
import {
  Command,
  CommandBus,
  CommandHandler,
  ICommandHandler,
  QueryBus,
} from '@nestjs/cqrs';
import { PullAirportOsmDataQuery } from '../../query/osm/pull-airport-osm-data.query';
import { PushAirportOsmDataCommand } from './push-airport-osm-data.command';
import {
  AirportOsmProposal,
  AirportOsmPushResult,
} from '../../../model/osm-upgrade.model';
import { mayApplyWithoutReview } from '../../../model/policy/osm-upgrade.policy';

export class ImportAirportOsmDataCommand extends Command<AirportOsmPushResult> {
  constructor(public readonly airportId: string) {
    super();
  }
}

@CommandHandler(ImportAirportOsmDataCommand)
export class ImportAirportOsmDataHandler implements ICommandHandler<
  ImportAirportOsmDataCommand,
  AirportOsmPushResult
> {
  private readonly logger = new Logger(ImportAirportOsmDataHandler.name);

  constructor(
    private readonly queryBus: QueryBus,
    private readonly commandBus: CommandBus,
  ) {}

  async execute(
    command: ImportAirportOsmDataCommand,
  ): Promise<AirportOsmPushResult> {
    const { airportId } = command;

    const pullQuery = new PullAirportOsmDataQuery(airportId);
    const proposal: AirportOsmProposal = await this.queryBus.execute(pullQuery);

    const keys = proposal.changes
      .filter(mayApplyWithoutReview)
      .map((change) => change.key);

    const pushCommand = new PushAirportOsmDataCommand(airportId, keys, false);
    const result: AirportOsmPushResult =
      await this.commandBus.execute(pushCommand);

    const { added, updated, failed } = result.totals;
    this.logger.log(
      `Imported OpenStreetMap data into ${result.icaoCode}: ` +
        `${added} added, ${updated} updated, ${failed} failed.`,
    );

    return result;
  }
}
