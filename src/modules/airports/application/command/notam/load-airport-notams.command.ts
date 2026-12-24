import { Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { OceanicTracksClient } from '../../../../../core/provider/oceanic-tracks/client/oceanic-tracks.client';
import { AirportNotamsRepository } from '../../../infra/database/airport-notams.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { NotamFeedRepository } from '../../../infra/database/notam-feed.repository';
import { AirportNotFoundError } from '../../../model/error/airport.error';
import { toStoredNotam } from '../../../model/mapper/faa-notam.mapper';

export class LoadAirportNotamsCommand {
  constructor(public readonly airportId: string) {}
}

@CommandHandler(LoadAirportNotamsCommand)
export class LoadAirportNotamsHandler implements ICommandHandler<LoadAirportNotamsCommand> {
  private readonly logger = new Logger(LoadAirportNotamsHandler.name);

  constructor(
    private readonly tracksClient: OceanicTracksClient,
    private readonly airportsRepository: AirportsRepository,
    private readonly notamsRepository: AirportNotamsRepository,
    private readonly feedRepository: NotamFeedRepository,
  ) {}

  async execute({ airportId }: LoadAirportNotamsCommand): Promise<void> {
    const [airport] = await this.airportsRepository.getIcaoCodes([airportId]);

    if (airport === undefined) {
      throw new AirportNotFoundError();
    }

    const now = new Date();
    await this.feedRepository.recordAirportAttempt(airportId, now);

    const { notams } = await this.tracksClient.listNotams(airport.icaoCode);

    await this.notamsRepository.replaceAirport(
      airportId,
      notams.map((notam) => ({ airportId, ...toStoredNotam(notam) })),
      now,
    );

    this.logger.log(`Loaded ${notams.length} NOTAMs at ${airport.icaoCode}.`);
  }
}
