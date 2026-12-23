import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import {
  airportOsmPullJobCacheKey,
  CACHE_TTL_MS,
} from '../../../../core/cache/cache.key';
import {
  AirportOsmPullFailure,
  OsmPullJob,
  OsmPullKind,
  OsmPullStatus,
} from '../../model/osm-pull.model';

type StoredJob = {
  status: OsmPullStatus.Pulling | OsmPullStatus.Failed;
  startedAt: number;
  attempt: number;
  failure: AirportOsmPullFailure | null;
};

/**
 * Background pulls live in the global cache beside the pull they retain, so a
 * job lost with its task (a deploy, a crash) disappears with it rather than
 * reading as running. Each write keeps the job for half an hour, well beyond
 * a pull's last read, so one stuck mid-read lapses on its own.
 */
@Injectable()
export class OsmPullJobsRepository {
  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  async find(airportId: string, kind: OsmPullKind): Promise<OsmPullJob | null> {
    const stored = await this.cache.get<StoredJob>(
      airportOsmPullJobCacheKey(airportId, kind),
    );

    if (stored === undefined || stored === null) {
      return null;
    }

    return {
      airportId,
      kind,
      status: stored.status,
      startedAt: new Date(stored.startedAt),
      attempt: stored.attempt,
      failure: stored.failure,
    };
  }

  async save(job: OsmPullJob): Promise<void> {
    await this.cache.set<StoredJob>(
      airportOsmPullJobCacheKey(job.airportId, job.kind),
      {
        status: job.status,
        startedAt: job.startedAt.getTime(),
        attempt: job.attempt,
        failure: job.failure,
      },
      CACHE_TTL_MS.AIRPORT_OSM_PULL_JOB,
    );
  }

  async remove(airportId: string, kind: OsmPullKind): Promise<void> {
    await this.cache.del(airportOsmPullJobCacheKey(airportId, kind));
  }
}
