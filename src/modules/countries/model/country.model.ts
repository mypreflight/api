import { ApiProperty } from '@nestjs/swagger';
import { Continent } from '../../../../prisma/client/enums';
import countryData from '../data/countries.data.json';

const REGIONAL_INDICATOR_BASE = 0x1f1e6;
const LETTER_A = 'A'.charCodeAt(0);

type CountryRecord = {
  code: string;
  name: string;
  continent: string;
};

export class CountryRef {
  @ApiProperty({
    description: 'ISO 3166-1 alpha-2 country code',
    example: 'DE',
  })
  code!: string;

  @ApiProperty({
    description: 'Country name in English',
    example: 'Germany',
  })
  name!: string;
}

export class Country extends CountryRef {
  @ApiProperty({
    description: 'Country flag as a pair of regional indicator symbols',
    example: '🇩🇪',
  })
  flag!: string;

  @ApiProperty({
    enum: Continent,
    example: Continent.europe,
  })
  continent!: Continent;
}

export class GetCountriesResponse {
  @ApiProperty({ type: [Country] })
  countries!: Country[];
}

function countryFlag(code: string): string {
  return String.fromCodePoint(
    ...[...code].map(
      (letter) => REGIONAL_INDICATOR_BASE + letter.charCodeAt(0) - LETTER_A,
    ),
  );
}

function toCountry(record: CountryRecord): Country {
  return {
    code: record.code,
    name: record.name,
    flag: countryFlag(record.code),
    continent: record.continent as Continent,
  };
}

export const COUNTRIES: readonly Country[] = (
  countryData as CountryRecord[]
).map(toCountry);
