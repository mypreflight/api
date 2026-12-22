import { readFileSync } from 'fs';
import { join } from 'path';
import { Prisma } from '../../client/client';

export type ProductionAirport = {
  icaoCode: string;
  dataQuality: NonNullable<Prisma.AirportCreateManyInput['dataQuality']>;
  shape: Prisma.InputJsonValue;
  terminals: Omit<Prisma.TerminalCreateManyInput, 'airportId'>[];
  parkingPositions: Omit<Prisma.ParkingPositionCreateManyInput, 'airportId'>[];
  gates: Omit<Prisma.GateCreateManyInput, 'airportId'>[];
  runways: Omit<Prisma.RunwayCreateManyInput, 'airportId'>[];
};

export type ProductionOutline = Pick<
  Prisma.AirportCreateManyInput,
  'dataQuality' | 'shape'
>;

const read = new Map<string, ProductionAirport>();

export function readProductionAirport(icaoCode: string): ProductionAirport {
  const cached = read.get(icaoCode);

  if (cached !== undefined) {
    return cached;
  }

  const airport = JSON.parse(
    readFileSync(
      join(__dirname, 'airport-data', `${icaoCode.toLowerCase()}.json`),
      'utf8',
    ),
  ) as ProductionAirport;
  read.set(icaoCode, airport);

  return airport;
}

export function productionOutline(icaoCode: string): ProductionOutline {
  const { dataQuality, shape } = readProductionAirport(icaoCode);

  return { dataQuality, shape };
}
