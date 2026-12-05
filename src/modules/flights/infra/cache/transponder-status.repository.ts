import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import {
  CACHE_TTL_MS,
  transponderStatusCacheKey,
} from '../../../../core/cache/cache.key';
import {
  GsxConnection,
  SimulatorConnection,
  TransponderStatus,
} from '../../model/transponder-status.model';

type StoredStatus = {
  simulator: SimulatorConnection;
  gsx: GsxConnection;
  receivedAt: number;
};

@Injectable()
export class TransponderStatusRepository {
  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  async find(flightId: string): Promise<TransponderStatus | null> {
    const stored = await this.cache.get<StoredStatus>(
      transponderStatusCacheKey(flightId),
    );

    if (stored === undefined || stored === null) {
      return null;
    }

    return {
      flightId,
      simulator: stored.simulator,
      gsx: stored.gsx,
      receivedAt: new Date(stored.receivedAt),
    };
  }

  async save(status: TransponderStatus): Promise<void> {
    await this.cache.set<StoredStatus>(
      transponderStatusCacheKey(status.flightId),
      {
        simulator: status.simulator,
        gsx: status.gsx,
        receivedAt: status.receivedAt.getTime(),
      },
      CACHE_TTL_MS.TRANSPONDER_STATUS,
    );
  }
}
