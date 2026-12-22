import { Prisma } from '../../client/client';
import { readProductionAirport } from './airport-data';
import { AIRPORT_IDS, PRODUCTION_AIRPORT_IDS } from './airports.seed';

export const TERMINAL_IDS = {
  frankfurtT1: 'd7fd7a84-1589-4a4f-9072-a9773f66e2b5',
  frankfurtT2: '26106c8a-aaee-4b84-bb6c-b5af3389e22f',
  warsawA: '104014ec-110e-483d-9f3c-8f6909fe4823',
} as const;

// Production's terminals for the airports in `PRODUCTION_AIRPORT_IDS` (see
// `airport-data/`), plus Bremen's, which the OpenStreetMap upgrade scenarios
// compare against the OpenStreetMap mock. `warsawA` is production's T1.
export async function loadTerminals(
  tx: Prisma.TransactionClient,
): Promise<void> {
  const terminals: Prisma.TerminalCreateManyInput[] = [
    ...Object.entries(PRODUCTION_AIRPORT_IDS).flatMap(([icaoCode, airportId]) =>
      readProductionAirport(icaoCode).terminals.map((terminal) => ({
        ...terminal,
        airportId,
      })),
    ),
    // EDDW, the OpenStreetMap upgrade fixture
    {
      id: '2b70a9cc-5c9e-4239-90d6-de30e60e2b27',
      airportId: AIRPORT_IDS.bremen,
      shortName: 'HT',
      fullName: 'Bremen Hauptterminal',
      averageTaxiTime: 5,
      operatorCodes: ['DLH', 'RYR'],
      shape: [
        {
          latitude: 53.052941,
          longitude: 8.784266,
        },
        {
          latitude: 53.053218,
          longitude: 8.784531,
        },
        {
          latitude: 53.052637,
          longitude: 8.786129,
        },
        {
          latitude: 53.051886,
          longitude: 8.78735,
        },
        {
          latitude: 53.051249,
          longitude: 8.786482,
        },
        {
          latitude: 53.05148,
          longitude: 8.786529,
        },
        {
          latitude: 53.051791,
          longitude: 8.786045,
        },
        {
          latitude: 53.051628,
          longitude: 8.785897,
        },
        {
          latitude: 53.051809,
          longitude: 8.786017,
        },
        {
          latitude: 53.05212,
          longitude: 8.785516,
        },
        {
          latitude: 53.051984,
          longitude: 8.785332,
        },
        {
          latitude: 53.052178,
          longitude: 8.785394,
        },
        {
          latitude: 53.052447,
          longitude: 8.784634,
        },
        {
          latitude: 53.052266,
          longitude: 8.784574,
        },
        {
          latitude: 53.052459,
          longitude: 8.784599,
        },
        {
          latitude: 53.052644,
          longitude: 8.784062,
        },
        {
          latitude: 53.052504,
          longitude: 8.783885,
        },
      ],
    },
  ];

  await tx.terminal.createMany({ data: terminals });
}
