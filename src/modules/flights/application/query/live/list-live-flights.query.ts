import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { CACHE_KEYS, CACHE_TTL_MS } from '../../../../../core/cache/cache.key';
import { cacheEnabled } from '../../../../../core/cache/cacheable.interceptor';
import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import { LivePositionsService } from '../../../infra/service/live-positions.service';
import {
  LiveFlight,
  LiveFlightCandidate,
} from '../../../model/live-flight.model';
import { toLiveFlights } from '../../../model/mapper/live-flight.mapper';

export class ListLiveFlightsQuery extends Query<LiveFlight[]> {}

@QueryHandler(ListLiveFlightsQuery)
export class ListLiveFlightsHandler implements IQueryHandler<ListLiveFlightsQuery> {
  constructor(
    private readonly repository: FlightsRepository,
    private readonly livePositions: LivePositionsService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  // The flights are held for 5 seconds, so however many people watch, the
  // database answers once per hold. Changing a flight's visibility drops the
  // hold (ChangeFlightVisibilityHandler), so a flight its pilot hides leaves
  // the map at once; a check-in or on-block shows up within the hold. With
  // CACHE_ENABLED=false (the functional suite) nothing is held.
  async execute(): Promise<LiveFlight[]> {
    const candidates = await this.candidates();

    if (candidates.length === 0) {
      return [];
    }

    const positions = await this.livePositions.latest();

    return toLiveFlights(candidates, positions, new Date());
  }

  private async candidates(): Promise<LiveFlightCandidate[]> {
    if (!cacheEnabled) {
      return this.repository.findLiveCandidates();
    }

    const held = await this.cache.get<LiveFlightCandidate[]>(
      CACHE_KEYS.LIVE_FLIGHT_CANDIDATES,
    );

    if (held !== undefined && held !== null) {
      return held;
    }

    const candidates = await this.repository.findLiveCandidates();
    await this.cache.set(
      CACHE_KEYS.LIVE_FLIGHT_CANDIDATES,
      candidates,
      CACHE_TTL_MS.LIVE_FLIGHT_CANDIDATES,
    );

    return candidates;
  }
}
