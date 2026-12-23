import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DomainEventEmitter } from '../../../../../core/domain/events/domain-event-emitter';
import { OsmPullWasStartedEvent } from '../../../../../core/domain/events/dto/airport.event';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { OsmPullJobsRepository } from '../../../infra/cache/osm-pull-jobs.repository';
import { OsmPullKind, OsmPullStatus } from '../../../model/osm-pull.model';

export class StartAirportOsmPullCommand extends Command<void> {
  constructor(
    public readonly airportId: string,
    public readonly kind: OsmPullKind,
    /** Null when the background import starts it. */
    public readonly startedById: string | null,
  ) {
    super();
  }
}

@CommandHandler(StartAirportOsmPullCommand)
export class StartAirportOsmPullHandler implements ICommandHandler<StartAirportOsmPullCommand> {
  constructor(
    private readonly airportsRepository: AirportsRepository,
    private readonly jobs: OsmPullJobsRepository,
    private readonly eventEmitter: DomainEventEmitter,
  ) {}

  async execute(command: StartAirportOsmPullCommand): Promise<void> {
    const { airportId, kind, startedById } = command;

    const airport = await this.airportsRepository.findById(airportId);
    const running = await this.jobs.find(airportId, kind);

    if (running?.status === OsmPullStatus.Pulling) {
      return;
    }

    const startedAt = new Date();
    await this.jobs.save({
      airportId,
      kind,
      status: OsmPullStatus.Pulling,
      startedAt,
      attempt: 1,
      failure: null,
    });

    const event = new OsmPullWasStartedEvent({
      airportId,
      icaoCode: airport.icaoCode,
      kind,
      startedAt,
      startedById,
    });
    this.eventEmitter.emit(event);
  }
}
