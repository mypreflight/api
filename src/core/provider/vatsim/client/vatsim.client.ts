import { ConfigService } from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';
import { AtisByIcao } from '../../atis/published-atis';
import { VatsimAtisEntry, VatsimDataPayload } from '../type/vatsim.types';
import { parseVatsimAtis } from './vatsim.parser';
import { getErrorMessage } from '../../../utils/error-message';
import { fetchWithRetry } from '../../http/fetch-with-retry';
import { SharedRead } from '../../http/shared-read';
import { MINUTE_MS } from '../../../utils/date';

const FETCH_OPTIONS = { timeoutMs: 10000, retries: 1, backoffMs: 100 };

@Injectable()
export class VatsimClient {
  private readonly logger = new Logger(VatsimClient.name);
  /** The feed is the whole network, about 2.4 MB, whichever airport is asked for. */
  private readonly feed = new SharedRead(() => this.readFeed(), MINUTE_MS);

  constructor(private readonly baseUrl: string) {}

  async fetchAtis(icaoCodes: string[]): Promise<AtisByIcao> {
    if (icaoCodes.length === 0) {
      return new Map();
    }

    try {
      const atis = await this.feed.get();

      this.logger.log(`Fetched VATSIM ATIS for ${icaoCodes.join(',')}`);

      return parseVatsimAtis(atis, icaoCodes);
    } catch (error) {
      const message = getErrorMessage(error);
      this.logger.error(`Error fetching VATSIM ATIS: ${message}`);
      throw error;
    }
  }

  private async readFeed(): Promise<VatsimAtisEntry[]> {
    const response = await fetchWithRetry(
      `${this.baseUrl}/v3/vatsim-data.json`,
      { headers: { Accept: 'application/json' } },
      FETCH_OPTIONS,
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch the VATSIM data feed: ${response.statusText}`,
      );
    }

    const payload = (await response.json()) as VatsimDataPayload;

    if (!Array.isArray(payload?.atis)) {
      throw new Error('The VATSIM data feed carried no ATIS list');
    }

    return payload.atis;
  }
}

export const VatsimClientProvider = {
  provide: VatsimClient,
  useFactory: (config: ConfigService) => {
    const baseUrl = config.getOrThrow<string>('VATSIM_DATA_API_HOST');

    return new VatsimClient(baseUrl);
  },
  inject: [ConfigService],
};
