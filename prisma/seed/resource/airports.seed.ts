import { Prisma } from '../../client/client';
import { Continent } from '../../../src/modules/airports/model/airport.model';
import { OsmPullFailureReason } from '../../../src/modules/airports/model/osm-pull.model';
import { CITY_IDS } from './cities.seed';
import { productionOutline } from './airport-data';

export const AIRPORT_IDS = {
  frankfurt: 'f35c094a-bec5-4803-be32-bd80a14b441a',
  warsaw: '616cbdd7-ccfc-4687-8cf6-1e7236435046',
  newYork: '3c721cc6-c653-4fad-be43-dc9d6a149383',
  paris: '79b8f884-f67d-4585-b540-36b0be7f551e',
  gooseBay: 'fa8ee2e9-fb94-4416-9ed0-4811efd488ae',
  reykjavik: '523b2d2f-9b60-405a-bd5a-90eed1b58e9a',
  stJohns: '6cf1fcd8-d072-46b5-8132-bd885b43dd97',
  philadelphia: 'e764251b-bb25-4e8b-8cc7-11b0397b4554',
  boston: 'c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3',
  bremen: '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf',
  orly: '93a9db1c-5047-489c-a018-178c3abd8a02',
  shannon: '2f1c5a84-6d3b-4e77-9a12-8c5b3e9d4f60',
  gander: '8b47e2d1-3f96-4c58-b0a7-6d2e9f1c4a83',
  knock: 'c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29',
} as const;

// Airports seeded with production's outline, data quality, terminals, stands,
// gates and runways, read from `airport-data/<icao>.json`. Gander isn't in
// production, so its file holds what an import from OpenStreetMap creates.
// Orly, flagship in production, stays low here, like every airport whose
// import nobody has reviewed.
export const PRODUCTION_AIRPORT_IDS = {
  EDDF: AIRPORT_IDS.frankfurt,
  EPWA: AIRPORT_IDS.warsaw,
  KJFK: AIRPORT_IDS.newYork,
  LFPG: AIRPORT_IDS.paris,
  CYYR: AIRPORT_IDS.gooseBay,
  BIKF: AIRPORT_IDS.reykjavik,
  CYYT: AIRPORT_IDS.stJohns,
  KPHL: AIRPORT_IDS.philadelphia,
  KBOS: AIRPORT_IDS.boston,
  LFPO: AIRPORT_IDS.orly,
  EINN: AIRPORT_IDS.shannon,
  CYQX: AIRPORT_IDS.gander,
} as const;

export async function loadAirports(
  tx: Prisma.TransactionClient,
): Promise<void> {
  const frankfurt: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.frankfurt,
    icaoCode: 'EDDF',
    iataCode: 'FRA',
    cityId: CITY_IDS.frankfurt,
    name: 'Frankfurt Rhein/Main',
    country: 'DE',
    timezone: 'Europe/Berlin',
    continent: Continent.Europe,
    location: {
      longitude: 8.57397,
      latitude: 50.04693,
    },
    ...productionOutline('EDDF'),
  };

  const warsaw: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.warsaw,
    icaoCode: 'EPWA',
    lastDataUpdate: new Date('2026-12-23T12:50:00.000Z'),
    iataCode: 'WAW',
    cityId: CITY_IDS.warsaw,
    name: 'Warsaw Chopin',
    country: 'PL',
    timezone: 'Europe/Warsaw',
    continent: Continent.Europe,
    monitorWeather: true,
    location: {
      longitude: 20.967123,
      latitude: 52.16575,
    },
    ...productionOutline('EPWA'),
  };

  const newYork: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.newYork,
    icaoCode: 'KJFK',
    iataCode: 'JFK',
    cityId: CITY_IDS.newYork,
    name: 'New York JFK',
    country: 'US',
    timezone: 'America/New_York',
    continent: Continent.NorthAmerica,
    location: {
      longitude: -73.7781,
      latitude: 40.6413,
    },
    ...productionOutline('KJFK'),
  };

  const paris: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.paris,
    icaoCode: 'LFPG',
    iataCode: 'CDG',
    cityId: CITY_IDS.paris,
    name: 'Paris Charles de Gaulle',
    country: 'FR',
    timezone: 'Europe/Paris',
    continent: Continent.Europe,
    location: {
      longitude: 2.55412,
      latitude: 49.00896,
    },
    ...productionOutline('LFPG'),
  };

  const gooseBay: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.gooseBay,
    icaoCode: 'CYYR',
    iataCode: 'YYR',
    cityId: CITY_IDS.gooseBay,
    name: 'Goose Bay Intl',
    country: 'CA',
    timezone: 'America/Goose_Bay',
    continent: Continent.NorthAmerica,
    location: {
      longitude: -60.409444,
      latitude: 53.319168,
    },
    ...productionOutline('CYYR'),
  };

  const reykjavik: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.reykjavik,
    icaoCode: 'BIKF',
    iataCode: 'KEF',
    cityId: CITY_IDS.reykjavik,
    name: 'Reykjavik Keflavik',
    country: 'IS',
    timezone: 'Atlantic/Reykjavik',
    continent: Continent.Europe,
    location: {
      longitude: -22.6056,
      latitude: 63.985,
    },
    ...productionOutline('BIKF'),
  };

  const stJohns: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.stJohns,
    icaoCode: 'CYYT',
    iataCode: 'YYT',
    cityId: CITY_IDS.stJohns,
    name: 'St. Johns Intl',
    country: 'CA',
    timezone: 'America/St_Johns',
    continent: Continent.NorthAmerica,
    location: {
      longitude: -52.751945,
      latitude: 47.61861,
    },
    ...productionOutline('CYYT'),
  };

  const philadelphia: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.philadelphia,
    icaoCode: 'KPHL',
    iataCode: 'PHL',
    cityId: CITY_IDS.philadelphia,
    name: 'Philadelphia Intl',
    country: 'US',
    timezone: 'America/New_York',
    continent: Continent.NorthAmerica,
    location: {
      longitude: -75.24349,
      latitude: 39.87113,
    },
    ...productionOutline('KPHL'),
  };

  const boston: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.boston,
    icaoCode: 'KBOS',
    iataCode: 'BOS',
    cityId: CITY_IDS.boston,
    name: 'Boston Logan Intl',
    country: 'US',
    timezone: 'America/New_York',
    continent: Continent.NorthAmerica,
    location: {
      longitude: -71.01663,
      latitude: 42.36454,
    },
    ...productionOutline('KBOS'),
    /** Followed at the FAA; the others still have SimBrief's NOTAMs. */
    notamsLoadedAt: new Date('2026-08-01T06:00:00.000Z'),
  };

  const bremen: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.bremen,
    icaoCode: 'EDDW',
    iataCode: 'BRE',
    cityId: CITY_IDS.bremen,
    name: 'Bremen',
    country: 'DE',
    timezone: 'Europe/Berlin',
    continent: Continent.Europe,
    location: {
      longitude: 8.786667,
      latitude: 53.0475,
    },
    shape: [
      { latitude: 53.051701, longitude: 8.787025 },
      { latitude: 53.051049, longitude: 8.788647 },
      { latitude: 53.050523, longitude: 8.787643 },
      { latitude: 53.049962, longitude: 8.788468 },
      { latitude: 53.050326, longitude: 8.789224 },
      { latitude: 53.049214, longitude: 8.789755 },
      { latitude: 53.049742, longitude: 8.790791 },
      { latitude: 53.049163, longitude: 8.793099 },
      { latitude: 53.049668, longitude: 8.802103 },
      { latitude: 53.049344, longitude: 8.810209 },
      { latitude: 53.048004, longitude: 8.814038 },
      { latitude: 53.046978, longitude: 8.814154 },
      { latitude: 53.044729, longitude: 8.811915 },
      { latitude: 53.044377, longitude: 8.798184 },
      { latitude: 53.039179, longitude: 8.788911 },
      { latitude: 53.038546, longitude: 8.7903 },
      { latitude: 53.039182, longitude: 8.791384 },
      { latitude: 53.038181, longitude: 8.793678 },
      { latitude: 53.036884, longitude: 8.792135 },
      { latitude: 53.038772, longitude: 8.788181 },
      { latitude: 53.038538, longitude: 8.787766 },
      { latitude: 53.039921, longitude: 8.783605 },
      { latitude: 53.043858, longitude: 8.776331 },
      { latitude: 53.04369, longitude: 8.768292 },
      { latitude: 53.045782, longitude: 8.766678 },
      { latitude: 53.046012, longitude: 8.760171 },
      { latitude: 53.046863, longitude: 8.761001 },
      { latitude: 53.046996, longitude: 8.766616 },
      { latitude: 53.048411, longitude: 8.766581 },
      { latitude: 53.048745, longitude: 8.773018 },
      { latitude: 53.051338, longitude: 8.777664 },
      { latitude: 53.052617, longitude: 8.776027 },
      { latitude: 53.052832, longitude: 8.776551 },
      { latitude: 53.052157, longitude: 8.777812 },
      { latitude: 53.052409, longitude: 8.778159 },
      { latitude: 53.052961, longitude: 8.776604 },
      { latitude: 53.053583, longitude: 8.77771 },
      { latitude: 53.052861, longitude: 8.778954 },
      { latitude: 53.053805, longitude: 8.781048 },
      { latitude: 53.052938, longitude: 8.781377 },
      { latitude: 53.053346, longitude: 8.784234 },
      { latitude: 53.052988, longitude: 8.78408 },
      { latitude: 53.052671, longitude: 8.786056 },
    ],
  };

  const orly: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.orly,
    icaoCode: 'LFPO',
    iataCode: 'ORY',
    cityId: CITY_IDS.paris,
    name: 'Paris Orly',
    country: 'FR',
    timezone: 'Europe/Paris',
    continent: Continent.Europe,
    location: {
      longitude: 2.35944,
      latitude: 48.7233,
    },
    // Waiting for OpenStreetMap's data to be read again, not attempted yet.
    awaitsOsmUpdate: true,
    ...productionOutline('LFPO'),
  };

  const shannon: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.shannon,
    icaoCode: 'EINN',
    lastDataUpdate: new Date('2026-01-03T18:41:00.000Z'),
    iataCode: 'SNN',
    cityId: CITY_IDS.shannon,
    name: 'Shannon Intl',
    country: 'IE',
    timezone: 'Europe/Dublin',
    continent: Continent.Europe,
    location: {
      longitude: -8.924817,
      latitude: 52.701978,
    },
    // OpenStreetMap could not be reached on the first attempt; two remain.
    awaitsOsmUpdate: true,
    osmUpdateAttempts: 1,
    osmUpdateAttemptedAt: new Date('2026-01-03T18:42:00.000Z'),
    osmUpdateFailure: OsmPullFailureReason.Unavailable,
    ...productionOutline('EINN'),
  };

  const gander: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.gander,
    icaoCode: 'CYQX',
    iataCode: 'YQX',
    cityId: CITY_IDS.gander,
    name: 'Gander Intl',
    country: 'CA',
    timezone: 'America/St_Johns',
    continent: Continent.NorthAmerica,
    location: {
      longitude: -54.5681,
      latitude: 48.936901,
    },
    ...productionOutline('CYQX'),
  };

  const knock: Prisma.AirportCreateManyInput = {
    id: AIRPORT_IDS.knock,
    icaoCode: 'EIKN',
    lastDataUpdate: new Date('2026-01-03T18:41:00.000Z'),
    iataCode: 'NOC',
    cityId: CITY_IDS.knock,
    name: 'Ireland West Knock',
    country: 'IE',
    timezone: 'Europe/Dublin',
    continent: Continent.Europe,
    location: {
      longitude: -8.818611,
      latitude: 53.910278,
    },
    // The import gave up after OpenStreetMap could not be reached three times.
    awaitsOsmUpdate: false,
    osmUpdateAttempts: 3,
    osmUpdateAttemptedAt: new Date('2026-01-03T18:52:00.000Z'),
    osmUpdateFailure: OsmPullFailureReason.Unavailable,
    shape: [
      { latitude: 53.909752, longitude: -8.807061 },
      { latitude: 53.910045, longitude: -8.804927 },
      { latitude: 53.910517, longitude: -8.803937 },
      { latitude: 53.910944, longitude: -8.800223 },
      { latitude: 53.911147, longitude: -8.799554 },
      { latitude: 53.9114, longitude: -8.797731 },
      { latitude: 53.912055, longitude: -8.797133 },
      { latitude: 53.912174, longitude: -8.796597 },
      { latitude: 53.912635, longitude: -8.797624 },
      { latitude: 53.913608, longitude: -8.800598 },
      { latitude: 53.914305, longitude: -8.804112 },
      { latitude: 53.914634, longitude: -8.804161 },
      { latitude: 53.916592, longitude: -8.805765 },
      { latitude: 53.915886, longitude: -8.810393 },
      { latitude: 53.915805, longitude: -8.810471 },
      { latitude: 53.915396, longitude: -8.810371 },
      { latitude: 53.915179, longitude: -8.812157 },
      { latitude: 53.915576, longitude: -8.812238 },
      { latitude: 53.915469, longitude: -8.81302 },
      { latitude: 53.91444, longitude: -8.812787 },
      { latitude: 53.914309, longitude: -8.813909 },
      { latitude: 53.913886, longitude: -8.813845 },
      { latitude: 53.913651, longitude: -8.815582 },
      { latitude: 53.913252, longitude: -8.815589 },
      { latitude: 53.913151, longitude: -8.815747 },
      { latitude: 53.913198, longitude: -8.815816 },
      { latitude: 53.912711, longitude: -8.816782 },
      { latitude: 53.912562, longitude: -8.817488 },
      { latitude: 53.912402, longitude: -8.819339 },
      { latitude: 53.914497, longitude: -8.820152 },
      { latitude: 53.913968, longitude: -8.824434 },
      { latitude: 53.913796, longitude: -8.824368 },
      { latitude: 53.913244, longitude: -8.829069 },
      { latitude: 53.911059, longitude: -8.828603 },
      { latitude: 53.909467, longitude: -8.841273 },
      { latitude: 53.908516, longitude: -8.840267 },
      { latitude: 53.907732, longitude: -8.839221 },
      { latitude: 53.906945, longitude: -8.837064 },
      { latitude: 53.906835, longitude: -8.836282 },
      { latitude: 53.907904, longitude: -8.827005 },
      { latitude: 53.907925, longitude: -8.824542 },
      { latitude: 53.909262, longitude: -8.813401 },
      { latitude: 53.909544, longitude: -8.812637 },
      { latitude: 53.909778, longitude: -8.811302 },
      { latitude: 53.909709, longitude: -8.807774 },
    ],
  };

  await tx.airport.createMany({
    data: [
      frankfurt,
      warsaw,
      newYork,
      paris,
      gooseBay,
      reykjavik,
      stJohns,
      philadelphia,
      boston,
      bremen,
      orly,
      shannon,
      gander,
      knock,
    ],
  });
}
