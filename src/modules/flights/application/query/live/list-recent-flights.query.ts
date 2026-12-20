import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { CACHE_KEYS, CACHE_TTL_MS } from '../../../../../core/cache/cache.key';
import { cacheEnabled } from '../../../../../core/cache/cacheable.interceptor';
import { FlightsRepository } from '../../../infra/database/repository/flights.repository';
import {
  RECENT_FLIGHTS_LISTED,
  RecentFlight,
} from '../../../model/live-flight.model';

export class ListRecentFlightsQuery extends Query<RecentFlight[]> {}

@QueryHandler(ListRecentFlightsQuery)
export class ListRecentFlightsHandler implements IQueryHandler<ListRecentFlightsQuery> {
  constructor(
    private readonly repository: FlightsRepository,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  // Held for a minute, so an on-block shows up within that. Changing a
  // flight's visibility drops the hold (ChangeFlightVisibilityHandler), so a
  // flight its pilot hides leaves the list at once. With CACHE_ENABLED=false
  // (the functional suite) nothing is held.
  async execute(): Promise<RecentFlight[]> {
    if (!cacheEnabled) {
      return this.repository.findRecentArrivals(RECENT_FLIGHTS_LISTED);
    }

    const held = await this.cache.get<RecentFlight[]>(
      CACHE_KEYS.LIVE_FLIGHT_RECENT,
    );

    if (held !== undefined && held !== null) {
      return held;
    }

    const flights = await this.repository.findRecentArrivals(
      RECENT_FLIGHTS_LISTED,
    );
    await this.cache.set(
      CACHE_KEYS.LIVE_FLIGHT_RECENT,
      flights,
      CACHE_TTL_MS.LIVE_FLIGHT_RECENT,
    );

    return flights;
  }
}
