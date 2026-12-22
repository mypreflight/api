import { Prisma } from '../../client/client';
import { readProductionAirport } from './airport-data';
import { AIRPORT_IDS, PRODUCTION_AIRPORT_IDS } from './airports.seed';

export const PARKING_POSITION_IDS = {
  frankfurtB42: 'ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9',
  frankfurtA11: 'ae098e8f-b088-41a6-a566-880c7dd5e931',
  warsaw4: '5537f377-dc35-41a9-9eda-c4db2f9a6431',
  warsaw10L: '3254f9a2-7680-41bb-89f1-962aa8065fa4',
  frankfurt445: '77646d11-415c-4090-bc2b-e85cd1814b64',
} as const;

// Production's stands for the airports in `PRODUCTION_AIRPORT_IDS` (see
// `airport-data/`), plus two fixtures production doesn't have: Frankfurt's
// spare stand 445, which no gate links, and Bremen's stand for the
// OpenStreetMap upgrade scenarios.
export async function loadParkingPositions(
  tx: Prisma.TransactionClient,
): Promise<void> {
  const parkingPositions: Prisma.ParkingPositionCreateManyInput[] = [
    ...Object.entries(PRODUCTION_AIRPORT_IDS).flatMap(([icaoCode, airportId]) =>
      readProductionAirport(icaoCode).parkingPositions.map(
        (parkingPosition) => ({ ...parkingPosition, airportId }),
      ),
    ),
    // EDDF, a spare stand no gate links
    {
      id: PARKING_POSITION_IDS.frankfurt445,
      airportId: AIRPORT_IDS.frankfurt,
      terminalId: 'd7fd7a84-1589-4a4f-9072-a9773f66e2b5',
      name: '445',
      bridge: 'no',
      stairs: 'with-bus-transport',
      deicing: 'no',
      gpu: 'standalone',
      pca: 'no',
      type: 'angled',
      spotType: 'passenger',
      assistance: 'marshaller',
      location: 'remote',
      noiseSensitivity: 'no',
      fuelingOptions: 'truck',
      coordinates: {
        latitude: 50.047,
        longitude: 8.5735,
      },
    },
    // EDDW, the OpenStreetMap upgrade fixture
    {
      id: '16f06be2-a4b3-4105-ba52-9d6a1235818e',
      airportId: AIRPORT_IDS.bremen,
      terminalId: '2b70a9cc-5c9e-4239-90d6-de30e60e2b27',
      name: '05',
      bridge: 'yes',
      stairs: 'no',
      deicing: 'possible',
      gpu: 'bridge',
      pca: 'bridge',
      type: 'straight-in',
      spotType: 'passenger',
      assistance: 'vdgs',
      location: 'gate',
      noiseSensitivity: 'yes',
      noiseSensitivityText:
        'Bremen night ban: 22:00-06:00 LT. Exemptions for medical or state flights.',
      noiseSensitivityStartTime: '22:00',
      noiseSensitivityEndTime: '06:00',
      fuelingOptions: 'truck',
      coordinates: {
        latitude: 53.051918,
        longitude: 8.783696,
      },
    },
  ];

  await tx.parkingPosition.createMany({ data: parkingPositions });
}
