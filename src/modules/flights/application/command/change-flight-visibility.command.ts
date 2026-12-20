import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { FlightTracking } from '../../model/flight.model';
import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { FlightsRepository } from '../../infra/database/repository/flights.repository';
import {
  CACHE_KEYS,
  flightBodyCacheKeys,
} from '../../../../core/cache/cache.key';

export class ChangeFlightVisibilityCommand {
  constructor(
    public readonly flightId: string,
    public readonly visibility: FlightTracking,
  ) {}
}

@CommandHandler(ChangeFlightVisibilityCommand)
export class ChangeFlightVisibilityHandler implements ICommandHandler<ChangeFlightVisibilityCommand> {
  constructor(
    private readonly flightsRepository: FlightsRepository,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  async execute(command: ChangeFlightVisibilityCommand): Promise<void> {
    const { flightId, visibility } = command;
    const flight = await this.flightsRepository.load(flightId);

    flight.changeTracking(visibility);

    await this.flightsRepository.save(flight);

    await Promise.all(
      [
        ...flightBodyCacheKeys(flightId),
        CACHE_KEYS.LIVE_FLIGHT_CANDIDATES,
        CACHE_KEYS.LIVE_FLIGHT_RECENT,
      ].map((key) => this.cacheManager.del(key)),
    );
  }
}
