import { Logger } from '@nestjs/common';
import { CommandBus, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { OceanicTracksClient } from '../../../../../core/provider/oceanic-tracks/client/oceanic-tracks.client';
import { FaaNotam } from '../../../../../core/provider/oceanic-tracks/type/oceanic-tracks.types';
import { HOUR_MS } from '../../../../../core/utils/date';
import {
  AirportNotamsRepository,
  AirportNotamToStore,
} from '../../../infra/database/airport-notams.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { NotamFeedRepository } from '../../../infra/database/notam-feed.repository';
import {
  changesToReplayAfter,
  changesWindow,
  nextNotamPull,
} from '../../../model/calculation/notam-feed.calculation';
import { toStoredNotam } from '../../../model/mapper/faa-notam.mapper';
import {
  NotamClassification,
  NotamFeedProgress,
  NotamFeedStep,
  NotamKey,
  NotamPull,
} from '../../../model/notam-feed.model';
import { LoadAirportNotamsCommand } from './load-airport-notams.command';

const RETRY_AIRPORT_AFTER_MS = HOUR_MS;

/** Makes the one read of the FAA that is due now. */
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

    switch (pull) {
      case NotamPull.Airport:
        return this.commandBus.execute(new LoadAirportNotamsCommand(waiting!));
      case NotamPull.Changes:
        return this.readChanges(progress, airportIds, now);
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

  private async readChanges(
    progress: NotamFeedProgress[],
    airportIds: Map<string, string>,
    now: Date,
  ): Promise<void> {
    const { since, hasMissed } = changesWindow(progress, now);

    await this.feedRepository.recordAttempt(NotamFeedStep.Changes, now);

    const changes = await this.tracksClient.listNotamChanges(since, [
      ...airportIds.keys(),
    ]);
    const notams = toRows(changes.notams, airportIds);
    const ended = changes.ended.flatMap(({ location, number }): NotamKey[] => {
      const airportId = airportIds.get(location);

      return airportId === undefined ? [] : [{ airportId, notamId: number }];
    });
    const readUpTo = new Date(
      Math.min(Date.parse(changes.readUpTo), now.getTime()),
    );

    await this.notamsRepository.applyChanges(notams, ended);
    await this.feedRepository.recordChanges(now, readUpTo, hasMissed);

    this.logger.log(
      `Read NOTAM changes since ${since.toISOString()}: ${notams.length} stored, ${ended.length} ended.`,
    );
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
      toRows(notams, airportIds),
      now,
    );
    await this.feedRepository.recordLoad(step, now, changesToReplayAfter(now));

    this.logger.log(
      `Loaded ${notams.length} ${classification} NOTAMs at ${airportIds.size} airports.`,
    );
  }
}

function toRows(
  notams: FaaNotam[],
  airportIds: Map<string, string>,
): AirportNotamToStore[] {
  return notams.flatMap((notam) => {
    const airportId = airportIds.get(notam.location);

    return airportId === undefined
      ? []
      : [{ airportId, ...toStoredNotam(notam) }];
  });
}
