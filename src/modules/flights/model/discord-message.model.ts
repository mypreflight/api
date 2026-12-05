import { Schedule } from './timesheet.model';

export type MessageAirport = {
  city: string;
  iataCode: string;
};

export type MessageAircraft = {
  registration: string;
  type: string;
};

export type BriefingWeather = {
  atis?: string;
  metar?: string;
  taf?: string;
};

export type BriefingSpecialLoad = {
  dangerousGoodsCount: number;
  cargoAircraftOnlyCount: number;
  specialLoadCount: number;
  worstColdChainRisk: string | null;
};

export type BriefingInput = {
  flightNumber: string;
  departure: MessageAirport;
  destination: MessageAirport;
  aircraft: MessageAircraft;
  schedule?: Partial<Schedule>;
  weather: BriefingWeather;
  specialLoad?: BriefingSpecialLoad | null;
  flightUrl: string;
};

export type AnnouncementInput = {
  flightNumber: string;
  departure: MessageAirport;
  destination: MessageAirport;
  blockTime: string;
  flightUrl: string;
};

export type BoardingAnnouncementInput = AnnouncementInput & {
  passengers?: number;
};

export type LoadsheetKind = 'preliminary' | 'final';

export type MessageCrewMember = {
  name: string;
  role: string;
};

export type MessageLoadsheet = {
  flightCrew: { pilots: number; reliefPilots: number; cabinCrew: number };
  passengers: number;
  cargo: number;
  payload: number;
  zeroFuelWeight: number;
  blockFuel: number;
};

export type LoadsheetInput = {
  kind: LoadsheetKind;
  flightNumber: string;
  crew: MessageCrewMember[];
  loadsheet: MessageLoadsheet;
  flightUrl: string;
};

export type DelayAllocationInput = {
  flightNumber: string;
  delayMinutes: number;
  allocationUrl: string;
};

export type DelayApprovalInput = {
  flightNumber: string;
  flightUrl: string;
};
