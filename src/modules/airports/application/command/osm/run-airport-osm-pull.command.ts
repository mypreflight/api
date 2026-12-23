import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { getErrorMessage } from '../../../../../core/utils/error-message';
import { OsmPullJobsRepository } from '../../../infra/cache/osm-pull-jobs.repository';
import { OsmAirportDataService } from '../../../infra/service/osm-airport-data.service';
import { toOsmPullFailure } from '../../../model/mapper/osm-pull.mapper';
import {
  AirportOsmPullFailure,
  OsmPullKind,
  OsmPullStatus,
} from '../../../model/osm-pull.model';
import { mayReadAgain } from '../../../model/policy/osm-upgrade.policy';
import { AirportDataChangesRepository } from '../../../infra/database/airport-data-changes.repository';
import {
  AirportDataChangeKind,
  DataChangeOrigin,
} from '../../../model/airport-data-change.model';
import { replacedGroundDetail } from '../../../model/calculation/data-change.calculation';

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
    public readonly startedById: string | null,
  ) {
    super();
  }
}

type ReadOutcome<Answer> =
  | { answer: Answer; failure: null }
  | { answer: null; failure: AirportOsmPullFailure; attempt: number };

/**
 * Reads OpenStreetMap until it answers or the pull runs out of reads, keeping
 * the job's state current for whoever is waiting on it. A review reads the
 * airport and then its ground detail, and retains both at once; the ground detail
 * has reads of its own, and failing them all costs the review nothing else. What
 * is retained or stored is written only when a read succeeds, so a failed
 * refresh leaves the one before it.
 */
@CommandHandler(RunAirportOsmPullCommand)
export class RunAirportOsmPullHandler implements ICommandHandler<RunAirportOsmPullCommand> {
  private readonly logger = new Logger(RunAirportOsmPullHandler.name);
  private readonly retryDelayMs: number;

  constructor(
    private readonly osmAirportData: OsmAirportDataService,
    private readonly jobs: OsmPullJobsRepository,
    private readonly dataChanges: AirportDataChangesRepository,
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
    if (command.kind === OsmPullKind.GroundDetail) {
      await this.importGroundDetail(command);
    } else {
      await this.retainForReview(command);
    }
  }

  private async retainForReview(
    command: RunAirportOsmPullCommand,
  ): Promise<void> {
    const { airportId, icaoCode, kind } = command;
    const pulledAt = new Date().toISOString();

    const airport = await this.readUntilAnswered(
      command,
      'infrastructure',
      () => this.osmAirportData.readAirport(icaoCode),
    );

    if (airport.failure !== null) {
      await this.fail(command, airport.failure, airport.attempt);

      return;
    }

    await this.keepPulling(command, 1, null);

    const ground = await this.readUntilAnswered(command, 'ground detail', () =>
      this.osmAirportData.readGroundDetail(icaoCode),
    );

    await this.osmAirportData.retain(airportId, icaoCode, {
      data: airport.answer,
      groundDetail: ground.answer?.detail ?? null,
      groundDetailFailure: ground.failure?.reason ?? null,
      pulledAt,
    });
    await this.jobs.remove(airportId, kind);
  }

  private async importGroundDetail(
    command: RunAirportOsmPullCommand,
  ): Promise<void> {
    const { airportId, icaoCode, kind, startedById } = command;
    const origin: DataChangeOrigin = {
      kind: AirportDataChangeKind.GroundDetailImport,
      changedById: startedById,
    };

    const ground = await this.readUntilAnswered(command, 'ground detail', () =>
      this.osmAirportData.readGroundDetail(icaoCode),
    );

    if (ground.failure !== null) {
      await this.dataChanges.recordFailedImport(
        airportId,
        origin,
        ground.failure.reason,
      );
      await this.fail(command, ground.failure, ground.attempt);

      return;
    }

    await this.osmAirportData.storeGroundDetail(
      airportId,
      ground.answer.detail,
      new Date(),
    );
    await this.dataChanges.recordImport(
      airportId,
      origin,
      ground.answer.readerVersion,
      [replacedGroundDetail()],
    );
    await this.jobs.remove(airportId, kind);
  }

  private async readUntilAnswered<Answer>(
    command: RunAirportOsmPullCommand,
    subject: string,
    read: () => Promise<Answer>,
  ): Promise<ReadOutcome<Answer>> {
    for (let attempt = 1; ; attempt++) {
      try {
        return { answer: await read(), failure: null };
      } catch (error) {
        const failure = toOsmPullFailure(error);
        const again = mayReadAgain(failure, attempt);

        this.logger.warn(
          `Read ${attempt} of the ${subject} OpenStreetMap holds for ${command.icaoCode} failed` +
            `${again ? ', reading again' : ''}: ${getErrorMessage(error)}`,
        );

        if (!again) {
          return { answer: null, failure, attempt };
        }

        await this.keepPulling(command, attempt + 1, failure);
        await delay(this.retryDelayMs * 2 ** (attempt - 1));
      }
    }
  }

  private keepPulling(
    { airportId, kind, startedAt }: RunAirportOsmPullCommand,
    attempt: number,
    failure: AirportOsmPullFailure | null,
  ): Promise<void> {
    return this.jobs.save({
      airportId,
      kind,
      status: OsmPullStatus.Pulling,
      startedAt,
      attempt,
      failure,
    });
  }

  private fail(
    { airportId, kind, startedAt }: RunAirportOsmPullCommand,
    failure: AirportOsmPullFailure,
    attempt: number,
  ): Promise<void> {
    return this.jobs.save({
      airportId,
      kind,
      status: OsmPullStatus.Failed,
      startedAt,
      attempt,
      failure,
    });
  }
}
