import { Commodity } from './commodity.model';
import { Continent } from '../../airports/model/airport.model';

export enum SourceTier {
  Airport = 'airport',
  Country = 'country',
  Continent = 'continent',
  Generic = 'generic',
}

export type DepartureContext = {
  iataCode: string;
  country: string;
  continent: Continent;
  month: number;
  destinationContinent: Continent;
};

export type OfferedCommodity = {
  commodity: Commodity;
  tier: SourceTier;
  weight: number;
};
