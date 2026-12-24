import { Prisma } from '../../client/client';
import {
  RunwayOperation,
  WeatherInformationType,
  WeatherSource,
} from '../../../src/modules/airports/model/airport-weather.model';
import { RUNWAY_IDS } from './runways.seed';

const WARSAW = '616cbdd7-ccfc-4687-8cf6-1e7236435046';
const FRANKFURT = 'f35c094a-bec5-4803-be32-bd80a14b441a';
const BOSTON = 'c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3';

const AVIATION_WEATHER_GOV_FETCHED_AT = new Date('2026-07-08T12:00:00.000Z');
const SAY_INTENTIONS_FETCHED_AT = new Date('2026-07-08T11:30:00.000Z');
const ATIS_FETCHED_AT = new Date('2026-07-08T12:05:00.000Z');

/** Current, so the app colours its map; the others are too old for that. */
const BOSTON_ATIS_FETCHED_AT = new Date();

const RUNWAYS = {
  warsaw11: RUNWAY_IDS.warsaw11,
  warsaw15: 'caeefbc3-d620-4af1-b5c7-175485a56db1',
  boston04R: 'affab21d-be0d-4281-bb94-4944122e91e9',
  boston33L: '06467ecc-9a99-46d8-aa96-d9956601302f',
  frankfurt18: '2fea3a8b-3fa8-41d4-ac9b-97004ebf2509',
  frankfurt25C: '290a31a8-ba88-436c-b9ab-d8a5c57ea81f',
  frankfurt25L: '01847392-32d8-4b6b-98e7-ee7b700677c5',
  frankfurt25R: 'b0fb79c5-840a-4005-a4f5-b5b8131ca1c9',
} as const;

const ATIS_RUNWAYS: Record<string, { arrival: string[]; departure: string[] }> =
  {
    '17349a5b-a0f3-4740-b04a-6493576fdccd': {
      arrival: [RUNWAYS.warsaw11],
      departure: [RUNWAYS.warsaw15],
    },
    'f6b7c755-acda-45a9-a6b6-457466aa0e08': {
      arrival: [RUNWAYS.boston04R],
      departure: [RUNWAYS.boston33L],
    },
    '5d0c8d8e-2b8f-4a55-9a51-0d3c7f1e6a21': {
      arrival: [RUNWAYS.boston04R],
      departure: [RUNWAYS.boston33L],
    },
    'a7e3c1b2-6f4d-4e8a-b1c9-3d2f5e7a9b04': {
      arrival: [RUNWAYS.frankfurt25R, RUNWAYS.frankfurt25L],
      departure: [],
    },
    'c4b9e2d1-8a7f-4c3e-9d6b-1f0e2a3c4d58': {
      arrival: [],
      departure: [RUNWAYS.frankfurt25C, RUNWAYS.frankfurt18],
    },
    'e8f1a2b3-c4d5-4e6f-8a9b-0c1d2e3f4a5b': {
      arrival: [RUNWAYS.frankfurt25R, RUNWAYS.frankfurt25L],
      departure: [],
    },
  };

export async function loadWeather(tx: Prisma.TransactionClient): Promise<void> {
  const weather: Prisma.AirportWeatherCreateManyInput[] = [
    {
      id: 'bf427471-4e87-4b4c-a5f9-24f5e295ab05',
      airportId: WARSAW,
      source: WeatherSource.AviationWeatherGov,
      informationType: WeatherInformationType.Metar,
      content: 'EPWA 081200Z 20006KT 9999 SCT040 24/13 Q1016 NOSIG',
      lastFetched: AVIATION_WEATHER_GOV_FETCHED_AT,
    },
    {
      id: '9ea4d8fe-e098-466f-a3f1-e997d34031c3',
      airportId: WARSAW,
      source: WeatherSource.AviationWeatherGov,
      informationType: WeatherInformationType.Taf,
      content:
        'EPWA 081100Z 0812/0918 20008KT 9999 SCT040 BECMG 0900/0902 24010KT',
      lastFetched: AVIATION_WEATHER_GOV_FETCHED_AT,
    },
    {
      id: '17349a5b-a0f3-4740-b04a-6493576fdccd',
      airportId: WARSAW,
      source: WeatherSource.SayIntentions,
      informationType: WeatherInformationType.Atis,
      content:
        'Warsaw Chopin airport, information Sierra. 1030 Zulu. Arriving runway 11. Departing runway 15. Wind 150 at 9. CAVOK. Temperature 29, dewpoint 12. QNH 1013. Transition level 80. Advise on initial contact you have information Sierra.',
      lastFetched: SAY_INTENTIONS_FETCHED_AT,
    },
    {
      id: '029388aa-805a-4de8-89bb-a3ac4db9a88f',
      airportId: WARSAW,
      source: WeatherSource.SayIntentions,
      informationType: WeatherInformationType.Metar,
      content: 'EPWA 101030Z 15009KT 130V190 CAVOK 29/12 Q1013 NOSIG',
      lastFetched: SAY_INTENTIONS_FETCHED_AT,
    },
    {
      id: '51f1542c-243f-4114-adf9-164e6a22b458',
      airportId: WARSAW,
      source: WeatherSource.SayIntentions,
      informationType: WeatherInformationType.Taf,
      content: 'EPWA 100830Z 1009/1109 17007KT CAVOK BECMG 1010/1013 26012KT',
      lastFetched: SAY_INTENTIONS_FETCHED_AT,
    },
    {
      id: 'e799cf41-0344-4b29-b111-ee9f635535e2',
      airportId: FRANKFURT,
      source: WeatherSource.AviationWeatherGov,
      informationType: WeatherInformationType.Metar,
      content: 'EDDF 081200Z 24008KT 9999 FEW035 22/12 Q1018 NOSIG',
      lastFetched: AVIATION_WEATHER_GOV_FETCHED_AT,
    },
    {
      id: 'f721308b-9a04-4b20-8af9-89b25fd1986e',
      airportId: FRANKFURT,
      source: WeatherSource.AviationWeatherGov,
      informationType: WeatherInformationType.Taf,
      content:
        'EDDF 081100Z 0812/0918 24010KT 9999 FEW035 BECMG 0815/0817 27012KT',
      lastFetched: AVIATION_WEATHER_GOV_FETCHED_AT,
    },
    {
      id: '0112b47c-576a-40c9-b669-e49abea97dc7',
      airportId: BOSTON,
      source: WeatherSource.AviationWeatherGov,
      informationType: WeatherInformationType.Metar,
      content: 'KBOS 081154Z 21009KT 10SM FEW040 24/16 A3000',
      lastFetched: AVIATION_WEATHER_GOV_FETCHED_AT,
    },
    {
      id: '7c183849-61ec-4088-b58d-e88b5bc9ce4a',
      airportId: BOSTON,
      source: WeatherSource.AviationWeatherGov,
      informationType: WeatherInformationType.Taf,
      content: 'KBOS 081120Z 0812/0918 21010KT P6SM FEW040',
      lastFetched: AVIATION_WEATHER_GOV_FETCHED_AT,
    },
    {
      id: 'f6b7c755-acda-45a9-a6b6-457466aa0e08',
      airportId: BOSTON,
      source: WeatherSource.SayIntentions,
      informationType: WeatherInformationType.Atis,
      content:
        'Logan airport, information Delta. 1054 Zulu. ILS runway 4 right approach in use. Departing runway 33 left. Wind 210 at 9. Visibility 10. Few 4000. Temperature 24, dewpoint 16. Altimeter 3000. Runway 4 left, 22 right is closed. Taxiway Tango is out of service. Taxiway Papa is out of service between Echo and runway 22 left. Taxiway Delta is out of service between runway 22 left and Charlie. Advise on initial contact you have information Delta.',
      lastFetched: BOSTON_ATIS_FETCHED_AT,
    },
    {
      id: 'd0045533-6800-4ef8-ac64-0f66e371f701',
      airportId: BOSTON,
      source: WeatherSource.SayIntentions,
      informationType: WeatherInformationType.Metar,
      content: 'KBOS 101054Z 21009KT 10SM FEW040 24/16 A3000',
      lastFetched: SAY_INTENTIONS_FETCHED_AT,
    },
    {
      id: '77b8fa2f-eeb1-4f1c-a3e5-fbbc5f428563',
      airportId: BOSTON,
      source: WeatherSource.SayIntentions,
      informationType: WeatherInformationType.Taf,
      content: 'KBOS 100820Z 1009/1109 21010KT P6SM FEW040',
      lastFetched: SAY_INTENTIONS_FETCHED_AT,
    },
    {
      id: '5d0c8d8e-2b8f-4a55-9a51-0d3c7f1e6a21',
      airportId: BOSTON,
      source: WeatherSource.FaaDatis,
      informationType: WeatherInformationType.Atis,
      content:
        'BOS ATIS INFO E 1154Z. 21009KT 10SM FEW040 24/16 A3000 (THREE ZERO ZERO ZERO). ILS RY 4R APCH IN USE. DEPG RY 33L. NOTAMS... RY 4L/22R CLSD, TWY T CLSD, TWY P CLSD BTN TWY E AND RY 22L, TWY D CLSD BTN RY 22L AND TWY C. ...ADVS YOU HAVE INFO E.',
      lastFetched: BOSTON_ATIS_FETCHED_AT,
      publishedAt: BOSTON_ATIS_FETCHED_AT,
    },
    {
      id: 'a7e3c1b2-6f4d-4e8a-b1c9-3d2f5e7a9b04',
      airportId: FRANKFURT,
      source: WeatherSource.AtisGuru,
      informationType: WeatherInformationType.AtisArrival,
      content:
        'EDDF ARR ATIS K\n1150Z\nARR-ATIS EDDF K METAR 081150\nEXPECT INDEPENDENT PARALLEL ILS APCH RWY 25R OR RWY 25L\nTRL 70\nQNH1018\nEND OF ATIS K',
      lastFetched: ATIS_FETCHED_AT,
      publishedAt: new Date('2026-07-08T11:56:00.000Z'),
    },
    {
      id: 'c4b9e2d1-8a7f-4c3e-9d6b-1f0e2a3c4d58',
      airportId: FRANKFURT,
      source: WeatherSource.AtisGuru,
      informationType: WeatherInformationType.AtisDeparture,
      content:
        'EDDF DEP ATIS M\n1150Z -DEP-ATIS EDDF M METAR 081150\n\t-RWY 25C 18\n\t-TRL 70\n\t-QNH1018',
      lastFetched: ATIS_FETCHED_AT,
      publishedAt: new Date('2026-07-08T10:41:00.000Z'),
    },
    {
      id: 'e8f1a2b3-c4d5-4e6f-8a9b-0c1d2e3f4a5b',
      airportId: FRANKFURT,
      source: WeatherSource.Vatsim,
      informationType: WeatherInformationType.AtisArrival,
      content:
        'ARR-ATIS EDDF K METAR 081150\nEXPECT INDEPENDENT PARALLEL ILS APCH RWY 25R OR RWY 25L\nTRL 70\n24008KT 9999 FEW035 T22 DP12 QNH1018.\nTWY L CLSD WEST OF N7. TWY N CLSD TO ACFT WINGSPAN MORE THAN 65M. RUN UP PAD 3 CLSD.',
      lastFetched: ATIS_FETCHED_AT,
      publishedAt: new Date('2026-07-08T12:04:31.000Z'),
    },
  ];

  await tx.airportWeather.createMany({
    data: weather.map((report) => ({
      ...report,
      runwaysResolved: Boolean(report.id && ATIS_RUNWAYS[report.id]),
    })),
  });

  await tx.airportWeatherRunway.createMany({
    data: Object.entries(ATIS_RUNWAYS).flatMap(
      ([airportWeatherId, { arrival, departure }]) => [
        ...arrival.map((runwayId) => ({
          airportWeatherId,
          runwayId,
          operation: RunwayOperation.Arrival,
        })),
        ...departure.map((runwayId) => ({
          airportWeatherId,
          runwayId,
          operation: RunwayOperation.Departure,
        })),
      ],
    ),
  });
}
