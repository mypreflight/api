import { ConfigService } from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';
import {
  FaaNotamChanges,
  FaaNotamClassification,
  FaaNotamSet,
  OceanicTracksErrorBody,
  OceanicTracksSet,
} from '../type/oceanic-tracks.types';
import {
  FaaNotamsUnavailableError,
  OceanicTracksUnavailableError,
} from '../error/oceanic-tracks.error';
import { getErrorMessage } from '../../../utils/error-message';
import {
  fetchWithRetry,
  FetchWithRetryOptions,
} from '../../http/fetch-with-retry';

const TRACKS_OPTIONS = { timeoutMs: 30000, retries: 1, backoffMs: 500 };

/** Never retried: each request spends one of the FAA's rationed reads. */
const NOTAMS_OPTIONS = { timeoutMs: 60000, retries: 0 };

@Injectable()
export class OceanicTracksClient {
  private readonly logger = new Logger(OceanicTracksClient.name);

  constructor(
    private readonly baseUrl: string,
    private readonly functionSecret: string,
  ) {}

  async listTracks(): Promise<OceanicTracksSet> {
    return this.get<OceanicTracksSet>(
      '/tracks',
      TRACKS_OPTIONS,
      new OceanicTracksUnavailableError(),
    );
  }

  /** Every NOTAM at one airport, in one of the FAA's rationed requests. */
  async listNotams(location: string): Promise<FaaNotamSet> {
    return this.getNotams<FaaNotamSet>('/notams', { location });
  }

  /** Every NOTAM of one class at the airports, from the FAA's full download. */
  async listAllNotams(
    classification: FaaNotamClassification,
    locations: string[],
  ): Promise<FaaNotamSet> {
    return this.getNotams<FaaNotamSet>('/notams/all', {
      classification,
      locations: locations.join(','),
    });
  }

  async listNotamChanges(
    since: Date,
    locations: string[],
  ): Promise<FaaNotamChanges> {
    return this.getNotams<FaaNotamChanges>('/notams/changes', {
      since: since.toISOString(),
      locations: locations.join(','),
    });
  }

  private async getNotams<T>(
    path: string,
    query: Record<string, string>,
  ): Promise<T> {
    return this.get<T>(
      `${path}?${new URLSearchParams(query).toString()}`,
      NOTAMS_OPTIONS,
      new FaaNotamsUnavailableError(),
    );
  }

  private async get<T>(
    path: string,
    options: FetchWithRetryOptions,
    unavailable: Error,
  ): Promise<T> {
    let response: Response;

    try {
      response = await fetchWithRetry(
        `${this.baseUrl}${path}`,
        {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${this.functionSecret}`,
          },
        },
        options,
      );
    } catch (error) {
      this.logger.error(
        `Error calling oceanic tracks provider: ${getErrorMessage(error)}`,
      );
      throw unavailable;
    }

    if (!response.ok) {
      const body = (await response
        .json()
        .catch(() => ({}))) as Partial<OceanicTracksErrorBody>;

      this.logger.error(
        `Oceanic tracks provider returned ${response.status}: ${body.error?.code ?? 'unknown'}`,
      );
      throw unavailable;
    }

    try {
      return (await response.json()) as T;
    } catch (error) {
      this.logger.error(
        `Oceanic tracks provider answered something unreadable: ${getErrorMessage(error)}`,
      );
      throw unavailable;
    }
  }
}

export const OceanicTracksClientProvider = {
  provide: OceanicTracksClient,
  useFactory: (config: ConfigService) => {
    const baseUrl = config.getOrThrow<string>(
      'OCEANIC_TRACKS_FUNCTION_BASE_URL',
    );
    const functionSecret = config.getOrThrow<string>(
      'OCEANIC_TRACKS_FUNCTION_SECRET',
    );

    return new OceanicTracksClient(baseUrl, functionSecret);
  },
  inject: [ConfigService],
};
