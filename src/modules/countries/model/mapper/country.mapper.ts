import { COUNTRIES, Country, CountryRef } from '../country.model';
import { Continent } from '../../../../../prisma/client/enums';
import { UnknownCountryCodeError } from '../error/country.error';

const NAME_ALIASES: Record<string, string> = {
  BURMA: 'MM',
  'CABO VERDE': 'CV',
  'CZECH REPUBLIC': 'CZ',
  'EAST TIMOR': 'TL',
  'HOLY SEE': 'VA',
  'IVORY COAST': 'CI',
  MACEDONIA: 'MK',
  PALESTINE: 'PS',
  SWAZILAND: 'SZ',
  TURKEY: 'TR',
  'UNITED STATES': 'US',
  VATICAN: 'VA',
};

const CONTINENT_NAMES: Record<Continent, string> = {
  [Continent.africa]: 'Africa',
  [Continent.antarctica]: 'Antarctica',
  [Continent.asia]: 'Asia',
  [Continent.europe]: 'Europe',
  [Continent.north_america]: 'North America',
  [Continent.oceania]: 'Oceania',
  [Continent.south_america]: 'South America',
};

export function continentName(continent: Continent): string {
  return CONTINENT_NAMES[continent];
}

export function normalizeCountryCode(value: string): string {
  return value.trim().toUpperCase();
}

const BY_CODE = new Map(COUNTRIES.map((country) => [country.code, country]));

const BY_NAME = new Map(
  COUNTRIES.map((country) => [country.name.toUpperCase(), country.code]),
);

export function findCountry(code: string): Country | null {
  return BY_CODE.get(normalizeCountryCode(code)) ?? null;
}

export function isKnownCountryCode(code: unknown): boolean {
  return typeof code === 'string' && BY_CODE.has(normalizeCountryCode(code));
}

export function findCountryByName(name: string): Country | null {
  const key = name.trim().toUpperCase();
  const code = BY_NAME.get(key) ?? NAME_ALIASES[key];

  return code ? (BY_CODE.get(code) ?? null) : null;
}

export function findCountryOrThrow(code: string): Country {
  const country = findCountry(code);

  if (!country) {
    throw new UnknownCountryCodeError(code);
  }

  return country;
}

export function toCountryRef(code: string): CountryRef {
  const country = findCountryOrThrow(code);

  return { code: country.code, name: country.name };
}
