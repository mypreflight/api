import { Continent } from '../../airports/model/airport.model';

export enum TransferRole {
  Local = 'local',
  OutboundTransfer = 'outbound_transfer',
  InboundTransfer = 'inbound_transfer',
  ThroughTransfer = 'through_transfer',
}

export const MINIMUM_CONNECTION_MINUTES = 90;

export type CargoAirport = {
  iataCode: string;
  continent: Continent;
};

export type FlightLeg = {
  departure: string;
  arrival: string;
};

export type ShipmentJourney = {
  origin: string;
  destination: string;
  transferRole: TransferRole;
  onwardCarrier: string | null;
  onwardFlightNumber: string | null;
  connectionMinutes: number | null;
};

export type JourneyContext = {
  leg: FlightLeg;
  departureContinent: Continent;
  arrivalContinent: Continent;
  candidates: CargoAirport[];
  carriers: string[];
  random: () => number;
};
