import type { Continent } from '../../../../prisma/client/client';

export type TotalProjection = {
  flights: number;
  distanceNm: number;
  airborneMinutes: number;
  blockMinutes: number;
  fuelBurned: number;
  longestFlightDistanceNm: number;
  longestFlightMinutes: number;
  firstFlightAt: Date | null;
  lastFlightAt: Date | null;
  mostFlownOperatorId: string | null;
};

export type TypeProjection = {
  type: string;
  flights: number;
  distanceNm: number;
  airborneMinutes: number;
  blockMinutes: number;
  firstFlownAt: Date;
  lastFlownAt: Date;
};

export type AirportProjection = {
  airportId: string;
  icaoCode: string;
  country: string;
  continent: Continent;
  visits: number;
  firstVisitAt: Date;
  lastVisitAt: Date;
};

export type DailyProjection = {
  day: Date;
  flights: number;
  distanceNm: number;
  airborneMinutes: number;
  blockMinutes: number;
  fuelBurned: number;
};

export type UserStatsProjection = {
  total: TotalProjection;
  byType: TypeProjection[];
  byAirport: AirportProjection[];
  daily: DailyProjection[];
};
