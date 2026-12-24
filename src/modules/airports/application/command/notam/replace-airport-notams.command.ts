import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  AirportNotamsRepository,
  AirportNotamsToStore,
} from '../../../infra/database/airport-notams.repository';
import { AirportsRepository } from '../../../infra/database/airports.repository';
import { NotamFeedRepository } from '../../../infra/database/notam-feed.repository';
import { DomainEventEmitter } from '../../../../../core/domain/events/domain-event-emitter';
import { NotamRefreshWasRequestedEvent } from '../../../../../core/domain/events/dto/airport.event';
import { notamsCheckedAt } from '../../../model/calculation/notam-feed.calculation';
import {
  AirportNotamData,
  AirportNotams,
} from '../../../model/airport-notam.model';

export class ReplaceAirportNotamsCommand {
  constructor(public readonly airports: AirportNotams[]) {}
}

@CommandHandler(ReplaceAirportNotamsCommand)
export class ReplaceAirportNotamsHandler implements ICommandHandler<ReplaceAirportNotamsCommand> {
  constructor(
    private readonly notamsRepository: AirportNotamsRepository,
    private readonly airportsRepository: AirportsRepository,
    private readonly feedRepository: NotamFeedRepository,
    private readonly eventEmitter: DomainEventEmitter,
  ) {}

  async execute(command: ReplaceAirportNotamsCommand): Promise<void> {
    const notamsByIcaoCode = this.mergeByIcaoCode(command.airports);

    if (notamsByIcaoCode.size === 0) {
      return;
    }

    const airportIds = await this.airportsRepository.findIdsByIcaoCodes([
      ...notamsByIcaoCode.keys(),
    ]);

    const followed = await this.listFollowed([...airportIds.values()]);
    const entries: AirportNotamsToStore[] = [];
    for (const [icaoCode, notams] of notamsByIcaoCode) {
      const airportId = airportIds.get(icaoCode);

      if (airportId && !followed.has(airportId)) {
        entries.push({ airportId, notams });
      }
    }

    await this.notamsRepository.replaceForAirports(entries);

    if (followed.size > 0) {
      this.eventEmitter.emit(
        new NotamRefreshWasRequestedEvent({ airportIds: [...followed] }),
      );
    }
  }

  /** The FAA's are fresher than a plan's, for as long as it is being read. */
  private async listFollowed(airportIds: string[]): Promise<Set<string>> {
    const progress = await this.feedRepository.listProgress();

    return notamsCheckedAt(progress, new Date()) === null
      ? new Set()
      : this.notamsRepository.filterLoadedFromFaa(airportIds);
  }

  private mergeByIcaoCode(
    airports: AirportNotams[],
  ): Map<string, AirportNotamData[]> {
    const merged = new Map<string, Map<string, AirportNotamData>>();

    for (const airport of airports) {
      const byNotamId = merged.get(airport.icaoCode) ?? new Map();

      for (const notam of airport.notams) {
        if (!byNotamId.has(notam.notamId)) {
          byNotamId.set(notam.notamId, notam);
        }
      }

      merged.set(airport.icaoCode, byNotamId);
    }

    return new Map(
      [...merged].map(([icaoCode, byNotamId]) => [
        icaoCode,
        [...byNotamId.values()],
      ]),
    );
  }
}
