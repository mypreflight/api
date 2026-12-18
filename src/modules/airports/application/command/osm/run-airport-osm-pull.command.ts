import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { OsmPullJobsRepository } from '../../../infra/cache/osm-pull-jobs.repository';
import { OsmAirportDataService } from '../../../infra/service/osm-airport-data.service';
import { toOsmPullFailure } from '../../../model/mapper/osm-pull.mapper';
import { OsmPullStatus } from '../../../model/osm-pull.model';
import { mayReadAgain } from '../../../model/policy/osm-upgrade.policy';

/** Production waits a minute before the second read and two before the third. */
const DEFAULT_RETRY_DELAY_SECONDS = 60;

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export class RunAirportOsmPullCommand extends Command<void> {
  constructor(
    public readonly airportId: string,
    public readonly icaoCode: string,
    public readonly startedAt: Date,
  ) {
    super();
  }
}

/**
 * Reads OpenStreetMap until it answers or the pull runs out of reads, keeping
 * the job's state current for whoever is waiting on it. The pull it retains is
 * written only when a read succeeds, so a failed refresh leaves the one held
 * before it.
 */
@CommandHandler(RunAirportOsmPullCommand)
export class RunAirportOsmPullHandler implements ICommandHandler<RunAirportOsmPullCommand> {
  private readonly logger = new Logger(RunAirportOsmPullHandler.name);
  private readonly retryDelayMs: number;

  constructor(
    private readonly osmAirportData: OsmAirportDataService,
    private readonly jobs: OsmPullJobsRepository,
    config: ConfigService,
  ) {
    this.retryDelayMs =
      Number(
        config.get<string>(
          'OSM_PULL_RETRY_DELAY_SECONDS',
          String(DEFAULT_RETRY_DELAY_SECONDS),
        ),
      ) * 1000;
  }

  async execute(command: RunAirportOsmPullCommand): Promise<void> {
    const { airportId, icaoCode, startedAt } = command;

    for (let attempt = 1; ; attempt++) {
      try {
        await this.osmAirportData.pull(
          airportId,
          icaoCode,
          new Date().toISOString(),
        );
        await this.jobs.remove(airportId);

        return;
      } catch (error) {
        const failure = toOsmPullFailure(error);
        const again = mayReadAgain(failure, attempt);

        this.logger.warn(
          `Read ${attempt} of OpenStreetMap for ${icaoCode} failed` +
            `${again ? ', reading again' : ''}: ${getErrorMessage(error)}`,
        );

        if (!again) {
          await this.jobs.save({
            airportId,
            status: OsmPullStatus.Failed,
            startedAt,
            attempt,
            failure,
          });

          return;
        }

        await this.jobs.save({
          airportId,
          status: OsmPullStatus.Pulling,
          startedAt,
          attempt: attempt + 1,
          failure,
        });
        await delay(this.retryDelayMs * 2 ** (attempt - 1));
      }
    }
  }
}
