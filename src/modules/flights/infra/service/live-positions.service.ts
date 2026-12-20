import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { AdsbClient } from '../../../../core/provider/adsb/client/adsb.client';
import {
  AdsbFlightTrack,
  AdsbLatestPosition,
  AdsbLatestPositionApiInput,
  AdsbPositionReport,
  transformLatestPosition,
} from '../../../../core/provider/adsb/type/adsb.types';
import { AdsbReceiverUnavailableError } from '../../../../core/provider/adsb/error/adsb.error';
import {
  adsbTrackCacheKey,
  CACHE_KEYS,
  CACHE_TTL_MS,
} from '../../../../core/cache/cache.key';
import { LIVE_POSITION_MAX_AGE_SECONDS } from '../../model/live-flight.model';

/**
 * The receiver's live data as visitors read it. Both reads are held for a
 * few seconds, so however many people watch, the receiver answers each
 * question once per hold.
 */
@Injectable()
export class LivePositionsService {
  constructor(
    private readonly adsbClient: AdsbClient,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async latest(): Promise<AdsbLatestPosition[]> {
    let positions = await this.cache.get<AdsbLatestPositionApiInput[]>(
      CACHE_KEYS.ADSB_LATEST_POSITIONS,
    );

    if (positions === undefined || positions === null) {
      positions = await this.adsbClient.listLatestPositions(
        LIVE_POSITION_MAX_AGE_SECONDS,
      );
      await this.cache.set(
        CACHE_KEYS.ADSB_LATEST_POSITIONS,
        positions,
        CACHE_TTL_MS.ADSB_LATEST_POSITIONS,
      );
    }

    return positions.map(transformLatestPosition);
  }

  async trackOf(callsign: string): Promise<AdsbFlightTrack> {
    const key = adsbTrackCacheKey(callsign);
    const cached = await this.cache.get<AdsbPositionReport[]>(key);

    if (cached !== undefined && cached !== null) {
      return cached.map((report) => ({
        ...report,
        date: new Date(report.date),
      }));
    }

    let track: AdsbFlightTrack;

    try {
      track = await this.adsbClient.getTrackHistory(callsign);
    } catch {
      throw new AdsbReceiverUnavailableError();
    }

    await this.cache.set(key, track, CACHE_TTL_MS.ADSB_TRACK);

    return track;
  }
}
