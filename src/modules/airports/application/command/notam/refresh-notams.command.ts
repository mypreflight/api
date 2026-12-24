import { Logger } from '@nestjs/common';
import { CommandBus, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { OceanicTracksClient } from '../../../../../core/provider/oceanic-tracks/client/oceanic-tracks.client';
import { ScheduledJobs } from '../../../../../core/scheduling/scheduled-jobs.service';
import { HOUR_MS } from '../../../../../core/utils/date';
import { AirportNotamsRepository } from '../../../infra/database/airport-notams.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { NotamFeedRepository } from '../../../infra/database/notam-feed.repository';
import {
  changesToReplayAfter,
  nextNotamPull,
} from '../../../model/calculation/notam-feed.calculation';
import { toAirportNotams } from '../../../model/mapper/faa-notam.mapper';
import {
  FAA_READ_JOB,
  FAA_READ_SPACING_SECONDS,
  NotamClassification,
  NotamFeedStep,
  NotamPull,
} from '../../../model/notam-feed.model';
import { LoadAirportNotamsCommand } from './load-airport-notams.command';
import { ReadNotamChangesCommand } from './read-notam-changes.command';

const RETRY_AIRPORT_AFTER_MS = HOUR_MS;

/** Makes the read of the FAA that is due now, if one is and the FAA allows it. */
export class RefreshNotamsCommand {}

@CommandHandler(RefreshNotamsCommand)
export class RefreshNotamsHandler implements ICommandHandler<RefreshNotamsCommand> {
  private readonly logger = new Logger(RefreshNotamsHandler.name);

  constructor(
    private readonly tracksClient: OceanicTracksClient,
    private readonly airportsRepository: AirportsRepository,
    private readonly notamsRepository: AirportNotamsRepository,
    private readonly feedRepository: NotamFeedRepository,
    private readonly commandBus: CommandBus,
    private readonly scheduledJobs: ScheduledJobs,
  ) {}

  async execute(): Promise<void> {
    const now = new Date();
    const airportIds = await this.airportsRepository.listIdsByIcaoCode();

    if (airportIds.size === 0) {
      return;
    }

    const progress = await this.feedRepository.listProgress();
    const waiting = await this.feedRepository.findWaitingAirport(
      new Date(now.getTime() - RETRY_AIRPORT_AFTER_MS),
    );
    const pull = nextNotamPull(progress, waiting !== null, now);

    if (pull === null) {
      return;
    }

    await this.scheduledJobs.runExclusively(
      FAA_READ_JOB,
      FAA_READ_SPACING_SECONDS,
      () => this.read(pull, waiting, airportIds, now),
    );
  }

  private async read(
    pull: NotamPull,
    waiting: string | null,
    airportIds: Map<string, string>,
    now: Date,
  ): Promise<void> {
    switch (pull) {
      case NotamPull.Airport:
        return this.commandBus.execute(new LoadAirportNotamsCommand(waiting!));
      case NotamPull.Changes:
        return this.commandBus.execute(new ReadNotamChangesCommand());
      case NotamPull.International:
        return this.load(
          NotamFeedStep.International,
          NotamClassification.International,
          airportIds,
          now,
        );
      case NotamPull.Domestic:
        return this.load(
          NotamFeedStep.Domestic,
          NotamClassification.Domestic,
          airportIds,
          now,
        );
      case NotamPull.Fdc:
        return this.load(
          NotamFeedStep.Fdc,
          NotamClassification.Fdc,
          airportIds,
          now,
        );
    }
  }

  private async load(
    step: NotamFeedStep,
    classification: NotamClassification,
    airportIds: Map<string, string>,
    now: Date,
  ): Promise<void> {
    await this.feedRepository.recordAttempt(step, now);

    const { notams } = await this.tracksClient.listAllNotams(classification, [
      ...airportIds.keys(),
    ]);

    await this.notamsRepository.replaceClassification(
      classification,
      [...airportIds.values()],
      toAirportNotams(notams, airportIds),
      now,
    );
    await this.feedRepository.recordLoad(step, now, changesToReplayAfter(now));

    this.logger.log(
      `Loaded ${notams.length} ${classification} NOTAMs at ${airportIds.size} airports.`,
    );
  }
}
