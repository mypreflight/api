import { Prisma } from '../../client/client';
import { readProductionAirport } from './airport-data';
import { AIRPORT_IDS, PRODUCTION_AIRPORT_IDS } from './airports.seed';

export const GATE_IDS = {
  frankfurtA10: '4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2101',
  frankfurtA11: '4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2102',
  warsaw11: 'd0758a79-052d-41ca-a2e6-63646b6aa08e',
} as const;

// Production's gates for the airports in `PRODUCTION_AIRPORT_IDS` (see
// `airport-data/`), plus fixtures production doesn't have: Frankfurt's A10
// and B5, which the gate and change-request scenarios edit, and Bremen's gate
// for the OpenStreetMap upgrade scenarios.
export async function loadGates(tx: Prisma.TransactionClient): Promise<void> {
  const gates: Prisma.GateCreateManyInput[] = [
    ...Object.entries(PRODUCTION_AIRPORT_IDS).flatMap(([icaoCode, airportId]) =>
      readProductionAirport(icaoCode).gates.map((gate) => ({
        ...gate,
        airportId,
      })),
    ),
    // EDDF, A10, which the scenarios edit
    {
      id: GATE_IDS.frankfurtA10,
      airportId: AIRPORT_IDS.frankfurt,
      terminalId: 'd7fd7a84-1589-4a4f-9072-a9773f66e2b5',
      name: 'A10',
      category: 'schengen',
      parkingPositionId: 'ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9',
      coordinates: {
        latitude: 50.047131,
        longitude: 8.574266,
      },
    },
    // EDDF, B5, which the scenarios edit
    {
      id: '4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2201',
      airportId: AIRPORT_IDS.frankfurt,
      terminalId: '26106c8a-aaee-4b84-bb6c-b5af3389e22f',
      name: 'B5',
      category: 'non-schengen',
      parkingPositionId: 'df5a931d-3b2e-4767-bdd4-1c14689e0e13',
      coordinates: {
        latitude: 50.046416,
        longitude: 8.574424,
      },
    },
    // EDDW, the OpenStreetMap upgrade fixture
    {
      id: '83456027-c380-4d53-953d-288a022efe2d',
      airportId: AIRPORT_IDS.bremen,
      terminalId: '2b70a9cc-5c9e-4239-90d6-de30e60e2b27',
      name: '5',
      category: 'schengen',
      parkingPositionId: '16f06be2-a4b3-4105-ba52-9d6a1235818e',
      coordinates: {
        latitude: 53.051918,
        longitude: 8.783696,
      },
    },
  ];

  await tx.gate.createMany({ data: gates });
}
