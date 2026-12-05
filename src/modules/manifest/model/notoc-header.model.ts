import { Continent } from '../../airports/model/airport.model';

export type NotocHeaderContext = {
  flightId: string;
  flightNumber: string;
  scheduledOffBlock: Date | null;
  operatorName: string;
  operatorIataCode: string;
  departure: {
    iataCode: string;
    city: string;
    country: string;
    continent: Continent;
  };
  aircraftRegistration: string;
  aircraftType: string;
};

export type NotocFlightFacts = {
  id: string;
  flightNumber: string;
  timesheet: { scheduled?: { offBlockTime: Date | string | null } | null };
  operator: { fullName: string; iataCode: string };
  aircraft: { registration: string; airframe: { type: string } };
};

export type NotocAirportFacts = {
  iataCode: string;
  city: { name: string };
  country: { code: string };
  continent: Continent;
};
