import { ConfigService } from '@nestjs/config';
import { Injectable, Logger } from '@nestjs/common';
import { SkylinkAirportResponse } from '../type/skylink.types';
import {
  MultipleSkylinkAirportsFoundError,
  SkylinkAirportNotFoundError,
  SkylinkUnavailableError,
  SkylinkUnknownCountryError,
} from './skylink.error';
import { fetchWithRetry } from '../../http/fetch-with-retry';
import { DomainError } from '../../../errors/domain-error';
import { getErrorMessage } from '../../../utils/error-message';
import {
  isKnownCountryCode,
  normalizeCountryCode,
} from '../../../../modules/countries/model/mapper/country.mapper';

@Injectable()
export class SkyLinkClient {
  private readonly logger = new Logger(SkyLinkClient.name);

  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
  ) {}

  async getAirportByIataCode(
    iataCode: string,
  ): Promise<SkylinkAirportResponse> {
    return this.findAirportBy('iata', iataCode);
  }

  async getAirportByIcaoCode(
    icaoCode: string,
  ): Promise<SkylinkAirportResponse> {
    return this.findAirportBy('icao', icaoCode);
  }

  private async findAirportBy(
    codeType: 'iata' | 'icao',
    code: string,
  ): Promise<SkylinkAirportResponse> {
    const url = `${this.baseUrl}/v1/airports?${codeType}=${code}`;
    const label = codeType.toUpperCase();

    try {
      const response = await fetchWithRetry(url, {
        headers: {
          'X-Api-Key': this.apiKey,
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        const answer = await response.text().catch(() => '');
        this.logger.error(
          `SkyLink answered ${response.status.toString()} for airport ${code}: ${answer.slice(0, 200)}`,
        );

        throw new SkylinkUnavailableError();
      }
      const body = (await response.json()) as SkylinkAirportResponse[];

      if (body.length === 0) {
        throw new SkylinkAirportNotFoundError(label, code);
      }

      if (body.length > 1) {
        throw new MultipleSkylinkAirportsFoundError(label, code);
      }

      this.logger.log(`Using SkyLink to get airport ${code}`);
      const airport = body[0] as SkylinkAirportResponse;

      const country = normalizeCountryCode(airport.country);

      if (!isKnownCountryCode(country)) {
        throw new SkylinkUnknownCountryError(code, airport.country);
      }

      return { ...airport, country, city: this.cityName(airport.city) };
    } catch (error) {
      this.logger.error(
        `Error using SkyLink to get airport ${code}: ${getErrorMessage(error)}`,
      );

      throw error instanceof DomainError
        ? error
        : new SkylinkUnavailableError();
    }
  }

  private cityName(reported: string): string {
    const [name] = reported.split(',');

    return name.trim();
  }
}

export const SkyLinkClientProvider = {
  provide: SkyLinkClient,
  useFactory: (config: ConfigService) => {
    const baseUrl = config.get<string>('SKYLINK_API_HOST') as string;
    const apiKey: string = config.get<string>('SKYLINK_API_TOKEN') as string;

    return new SkyLinkClient(baseUrl, apiKey);
  },
  inject: [ConfigService],
};
