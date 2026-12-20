import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaService } from '../../src/core/provider/prisma/prisma.service';
import {
  flightWithContext,
  LIVE_STATUSES,
  PLANNED_FLIGHTS,
  trackOf,
} from './resource/flight-plans.seed';

const MOCK_DIRECTORY = join(__dirname, '../../docker/mock');
const ENVIRONMENT = join(MOCK_DIRECTORY, 'adsb.json');

type MockRoute = {
  uuid: string;
  endpoint: string;
  responses: { uuid: string; filePath: string; disableTemplating?: boolean }[];
};
type MockEnvironment = {
  routes: MockRoute[];
  rootChildren: { type: string; uuid: string }[];
};

const LATEST_ENDPOINT = 'api/v1/position';
const LATEST_FILE = 'adsb/latest.json';

// The receiver last heard these callsigns longer ago than the live map
// allows, so their flights stay off it while public and in the air.
const QUIET_CALLSIGNS = new Set(['AAL4910']);

type MockReport = { callsign: string; date: string };

function receivedAtTemplate(callsign: string, index: number): string {
  const secondsAgo = QUIET_CALLSIGNS.has(callsign)
    ? 1800
    : 3 + ((index * 7) % 25);

  return `{{dateTimeShift date=(now) seconds=-${secondsAgo}}}`;
}

/**
 * `GET /api/v1/position` answers each mocked callsign's latest report,
 * received a few seconds before the request, so the live map is never empty
 * however old the seeded dates are.
 */
function writeLatestPositions(environment: MockEnvironment): void {
  const callsigns = environment.routes
    .map((route) => route.endpoint)
    .filter(
      (endpoint) =>
        endpoint.startsWith(`${LATEST_ENDPOINT}/`) && !endpoint.includes(':'),
    )
    .map((endpoint) => endpoint.slice(LATEST_ENDPOINT.length + 1))
    .sort();

  const latest = callsigns.flatMap((callsign, index) => {
    const track = JSON.parse(
      readFileSync(join(MOCK_DIRECTORY, 'adsb', `${callsign}.json`), 'utf8'),
    ) as MockReport[];
    const last = [...track].sort((a, b) => a.date.localeCompare(b.date)).at(-1);

    return last === undefined
      ? []
      : [{ ...last, receivedAt: receivedAtTemplate(callsign, index) }];
  });

  writeFileSync(
    join(MOCK_DIRECTORY, LATEST_FILE),
    `${JSON.stringify(latest, null, 2)}\n`,
  );
  registerLatestRoute(environment);
}

function registerLatestRoute(environment: MockEnvironment): void {
  if (environment.routes.some((route) => route.endpoint === LATEST_ENDPOINT)) {
    return;
  }

  const template = environment.routes.find(
    (route) =>
      route.endpoint.startsWith(`${LATEST_ENDPOINT}/`) &&
      !route.endpoint.includes(':'),
  );

  if (template === undefined) {
    throw new Error('adsb.json has no position route to copy');
  }

  const route: MockRoute = {
    ...structuredClone(template),
    uuid: randomUUID(),
    endpoint: LATEST_ENDPOINT,
    responses: template.responses.map((response) => ({
      ...structuredClone(response),
      uuid: randomUUID(),
      filePath: LATEST_FILE,
      disableTemplating: false,
    })),
  };

  environment.routes.push(route);
  environment.rootChildren.push({ type: 'route', uuid: route.uuid });
}

function registerRoute(environment: MockEnvironment, callsign: string): void {
  const endpoint = `api/v1/position/${callsign}`;

  if (environment.routes.some((route) => route.endpoint === endpoint)) {
    return;
  }

  const template = environment.routes.find(
    (route) =>
      route.endpoint.startsWith('api/v1/position/') &&
      !route.endpoint.includes(':'),
  );

  if (template === undefined) {
    throw new Error('adsb.json has no position route to copy');
  }

  const route: MockRoute = {
    ...structuredClone(template),
    uuid: randomUUID(),
    endpoint,
    responses: template.responses.map((response) => ({
      ...structuredClone(response),
      uuid: randomUUID(),
      filePath: `adsb/${callsign}.json`,
    })),
  };

  environment.routes.push(route);
  environment.rootChildren.push({ type: 'route', uuid: route.uuid });
}

async function writeMocks(): Promise<void> {
  const prisma = new PrismaService();
  const environment = JSON.parse(
    readFileSync(ENVIRONMENT, 'utf8'),
  ) as MockEnvironment;

  for (const { flightId, navlog } of PLANNED_FLIGHTS) {
    const flight = await prisma.flight.findUniqueOrThrow({
      where: { id: flightId },
      include: flightWithContext,
    });

    if (!LIVE_STATUSES.has(flight.status)) {
      continue;
    }

    writeFileSync(
      join(MOCK_DIRECTORY, 'adsb', `${flight.callsign}.json`),
      `${JSON.stringify(trackOf(flight, navlog), null, 2)}\n`,
    );
    registerRoute(environment, flight.callsign);
    console.log(`Wrote ${flight.callsign}`);
  }

  writeLatestPositions(environment);
  writeFileSync(ENVIRONMENT, `${JSON.stringify(environment, null, 2)}\n`);
  await prisma.$disconnect();
}

writeMocks().catch((error) => {
  console.error(error);
  process.exit(1);
});
