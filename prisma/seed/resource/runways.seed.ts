import { Prisma } from '../../client/client';
import { readProductionAirport } from './airport-data';
import { AIRPORT_IDS, PRODUCTION_AIRPORT_IDS } from './airports.seed';

export const RUNWAY_IDS = {
  frankfurt07C: '32121288-2550-4b81-a558-9a7193ef6c97',
  warsaw11: '0aaaf26f-29df-45d3-8330-f85f9838de2f',
} as const;

// Production's runways for the airports in `PRODUCTION_AIRPORT_IDS` (see
// `airport-data/`). Production holds none for Philadelphia, because nobody has
// tagged their length on OpenStreetMap, so they are written here from the
// centrelines mapped there; 08/26 has no width there either, and none here. Bremen's stay as the OpenStreetMap upgrade
// scenarios need them.
export async function loadRunways(tx: Prisma.TransactionClient): Promise<void> {
  const runways: Prisma.RunwayCreateManyInput[] = [
    ...Object.entries(PRODUCTION_AIRPORT_IDS).flatMap(([icaoCode, airportId]) =>
      readProductionAirport(icaoCode).runways.map((runway) => ({
        ...runway,
        airportId,
      })),
    ),
    // KPHL 08, production holds no runways for Philadelphia
    {
      id: '995850fd-33ef-4f57-932c-f8d383543bc5',
      airportId: AIRPORT_IDS.philadelphia,
      designator: '08',
      length: 1520,
      width: null,
      displace: null,
      trueHeading: 75,
      magneticHeading: 87,
      elevation: 11,
      surfaceType: 'asphalt',
      lightingType: 'MIRL',
      coordinates: {
        latitude: 39.8783384,
        longitude: -75.2300108,
      },
    },
    // KPHL 09L, production holds no runways for Philadelphia
    {
      id: '880c5052-2a94-49e3-8178-3b63359494c8',
      airportId: AIRPORT_IDS.philadelphia,
      designator: '09L',
      length: 2890,
      width: 46,
      displace: null,
      trueHeading: 75,
      magneticHeading: 87,
      elevation: 11,
      surfaceType: 'asphalt',
      lightingType: 'HIRL',
      coordinates: {
        latitude: 39.8686889,
        longitude: -75.2556632,
      },
    },
    // KPHL 09R, production holds no runways for Philadelphia
    {
      id: '5d2dc3af-5f11-405d-8d66-67f467297367',
      airportId: AIRPORT_IDS.philadelphia,
      designator: '09R',
      length: 3650,
      width: 61,
      displace: null,
      trueHeading: 75,
      magneticHeading: 87,
      elevation: 11,
      surfaceType: 'asphalt',
      lightingType: 'HIRL',
      coordinates: {
        latitude: 39.8608151,
        longitude: -75.275198,
      },
    },
    // KPHL 17, production holds no runways for Philadelphia
    {
      id: '394d17c1-4297-43c5-ba86-726461156d1b',
      airportId: AIRPORT_IDS.philadelphia,
      designator: '17',
      length: 1982,
      width: 46,
      displace: null,
      trueHeading: 159,
      magneticHeading: 171,
      elevation: 11,
      surfaceType: 'asphalt',
      lightingType: 'MIRL',
      coordinates: {
        latitude: 39.8876608,
        longitude: -75.2360905,
      },
    },
    // KPHL 26, production holds no runways for Philadelphia
    {
      id: 'e13bc709-4e34-41b8-8537-55965dc057e3',
      airportId: AIRPORT_IDS.philadelphia,
      designator: '26',
      length: 1520,
      width: null,
      displace: null,
      trueHeading: 255,
      magneticHeading: 267,
      elevation: 11,
      surfaceType: 'asphalt',
      lightingType: 'MIRL',
      coordinates: {
        latitude: 39.8817799,
        longitude: -75.2127679,
      },
    },
    // KPHL 27L, production holds no runways for Philadelphia
    {
      id: '8b35ca2e-8b58-4021-b37c-b9d08c2ea4c3',
      airportId: AIRPORT_IDS.philadelphia,
      designator: '27L',
      length: 3650,
      width: 61,
      displace: null,
      trueHeading: 255,
      magneticHeading: 267,
      elevation: 11,
      surfaceType: 'asphalt',
      lightingType: 'HIRL',
      coordinates: {
        latitude: 39.8690747,
        longitude: -75.2338053,
      },
    },
    // KPHL 27R, production holds no runways for Philadelphia
    {
      id: 'b6a0f863-d46a-4d44-8102-59f395e0a851',
      airportId: AIRPORT_IDS.philadelphia,
      designator: '27R',
      length: 2890,
      width: 46,
      displace: null,
      trueHeading: 255,
      magneticHeading: 267,
      elevation: 11,
      surfaceType: 'asphalt',
      lightingType: 'HIRL',
      coordinates: {
        latitude: 39.8752293,
        longitude: -75.2228941,
      },
    },
    // KPHL 35, production holds no runways for Philadelphia
    {
      id: '98f8d86b-6d5c-439c-b1c2-e8d7c5a888fb',
      airportId: AIRPORT_IDS.philadelphia,
      designator: '35',
      length: 1982,
      width: 46,
      displace: null,
      trueHeading: 339,
      magneticHeading: 351,
      elevation: 11,
      surfaceType: 'asphalt',
      lightingType: 'MIRL',
      coordinates: {
        latitude: 39.8710036,
        longitude: -75.2278078,
      },
    },
    // EDDW, the OpenStreetMap upgrade fixture
    {
      id: 'c6f68bb7-84f9-4c98-a6ef-1b496a182f42',
      airportId: AIRPORT_IDS.bremen,
      designator: '09',
      length: 2037,
      width: 45,
      displace: null,
      trueHeading: 90,
      magneticHeading: 87,
      elevation: 4,
      surfaceType: 'asphalt',
      lightingType: 'HIRL',
      coordinates: {
        latitude: 53.04648,
        longitude: 8.77006,
      },
    },
    // EDDW, the OpenStreetMap upgrade fixture
    {
      id: 'bfe24fb8-6016-4949-8992-cc2d91801db9',
      airportId: AIRPORT_IDS.bremen,
      designator: '27',
      length: 2037,
      width: 45,
      displace: null,
      trueHeading: 270,
      magneticHeading: 267,
      elevation: 4,
      surfaceType: 'asphalt',
      lightingType: 'HIRL',
      coordinates: {
        latitude: 53.04737,
        longitude: 8.80934,
      },
    },
  ];

  await tx.runway.createMany({ data: runways });
}
