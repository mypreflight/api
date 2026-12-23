import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { OsmPullJobsRepository } from '../../../infra/cache/osm-pull-jobs.repository';
import { OsmAirportDataService } from '../../../infra/service/osm-airport-data.service';
import { toOsmPullFailure } from '../../../model/mapper/osm-pull.mapper';
import { OsmPullKind, OsmPullStatus } from '../../../model/osm-pull.model';
import { mayReadAgain } from '../../../model/policy/osm-upgrade.policy';

/** Production waits a minute before the second read and two before the third. */
const DEFAULT_RETRY_DELAY_SECONDS = 60;

const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export class RunAirportOsmPullCommand extends Command<void> {
  constructor(
    public readonly airportId: string,
    public readonly icaoCode: string,
    public readonly kind: OsmPullKind,
    public readonly startedAt: Date,
  ) {
    super();
  }
}

/**
 * Reads OpenStreetMap until it answers or the pull runs out of reads, keeping
 * the job's state current for whoever is waiting on it. What it reads, the pull
 * retained for review or the stored ground detail, is written only when a read
 * succeeds, so a failed refresh leaves the one before it.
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
    const { airportId, icaoCode, kind, startedAt } = command;

    for (let attempt = 1; ; attempt++) {
      try {
        await this.read(airportId, icaoCode, kind);
        await this.jobs.remove(airportId, kind);

        return;
      } catch (error) {
        const failure = toOsmPullFailure(error);
        const again = mayReadAgain(failure, attempt);

        this.logger.warn(
          `Read ${attempt} of the ${kind} OpenStreetMap holds for ${icaoCode} failed` +
            `${again ? ', reading again' : ''}: ${getErrorMessage(error)}`,
        );

        if (!again) {
          await this.jobs.save({
            airportId,
            kind,
            status: OsmPullStatus.Failed,
            startedAt,
            attempt,
            failure,
          });

          return;
        }

        await this.jobs.save({
          airportId,
          kind,
          status: OsmPullStatus.Pulling,
          startedAt,
          attempt: attempt + 1,
          failure,
        });
        await delay(this.retryDelayMs * 2 ** (attempt - 1));
      }
    }
  }

  private async read(
    airportId: string,
    icaoCode: string,
    kind: OsmPullKind,
  ): Promise<void> {
    const now = new Date();

    if (kind === OsmPullKind.GroundDetail) {
      await this.osmAirportData.importGroundDetail(airportId, icaoCode, now);
    } else {
      await this.osmAirportData.pull(airportId, icaoCode, now.toISOString());
    }
  }
}
