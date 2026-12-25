import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { OceanicTracksClient } from '../../../../../core/provider/oceanic-tracks/client/oceanic-tracks.client';
import { AirportNotamsRepository } from '../../../infra/database/airport-notams.repository';
import { NotamFeedRepository } from '../../../infra/database/notam-feed.repository';
import { changesWindow } from '../../../model/calculation/notam-feed.calculation';
import { toAirportNotams } from '../../../model/mapper/faa-notam.mapper';
import { NotamFeedStep, NotamKey } from '../../../model/notam-feed.model';

/** Reads what the FAA changed at the airports followed since the last time. */
export class ReadNotamChangesCommand {}

@CommandHandler(ReadNotamChangesCommand)
export class ReadNotamChangesHandler implements ICommandHandler<ReadNotamChangesCommand> {
  private readonly logger = new Logger(ReadNotamChangesHandler.name);

  constructor(
    private readonly tracksClient: OceanicTracksClient,
    private readonly notamsRepository: AirportNotamsRepository,
    private readonly feedRepository: NotamFeedRepository,
  ) {}

  async execute(): Promise<void> {
    const now = new Date();
    const [airportIds, progress] = await Promise.all([
      this.feedRepository.listFollowedAirports(),
      this.feedRepository.listProgress(),
    ]);
    const { since, hasMissed } = changesWindow(progress, now);

    await this.feedRepository.recordAttempt(NotamFeedStep.Changes, now);
    const forgotten = await this.notamsRepository.forgetUnfollowed([
      ...airportIds.values(),
    ]);

    const changes = await this.tracksClient.listNotamChanges(since, [
      ...airportIds.keys(),
    ]);
    const notams = toAirportNotams(changes.notams, airportIds);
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
      `Read NOTAM changes since ${since.toISOString()}: ${notams.length} stored, ${ended.length} ended, ${forgotten} airports no longer followed.`,
    );
  }
}
