import { randomUUID } from 'node:crypto';
import { Prisma } from '../../../../../../prisma/client/client';
import { FlightStatus } from '../../../model/flight.model';

type Transaction = Prisma.TransactionClient;
type Overrides = Record<string, Prisma.Sql>;

const NULL = Prisma.sql`NULL`;
const FALSE = Prisma.sql`false`;

const FLIGHT_OVERRIDES: Overrides = {
  status: Prisma.sql`${FlightStatus.Ready}`,
  createdAt: Prisma.sql`now()`,
  positionReports: Prisma.sql`'[]'::jsonb`,
  pathOutline: NULL,
  isPathAvailable: FALSE,
  isEmergencyDeclared: FALSE,
  isDiversionDeclared: FALSE,
  actualOffBlockTime: NULL,
  actualTakeoffTime: NULL,
  actualArrivalTime: NULL,
  actualOnBlockTime: NULL,
  predictedOffBlockTime: NULL,
  predictedTakeoffTime: NULL,
  predictedArrivalTime: NULL,
  predictedOnBlockTime: NULL,
  actualFuelBurned: NULL,
  actualAirborneMinutes: NULL,
  actualBlockMinutes: NULL,
  completedAt: NULL,
  manifestRegeneratedAt: NULL,
  manifestRevision: Prisma.sql`0`,
};

const TABLES_KEYED_BY_FLIGHT = [
  'airport_flight',
  'crew_flight',
  'flight_route_fix',
  'flight_oceanic_track',
  'flight_etops_airport',
  'flight_fuel_plan',
  'flight_alternate_leg',
  'flight_fuel_impact',
];

const identifier = (name: string): Prisma.Sql => Prisma.raw(`"${name}"`);

async function columnsOf(tx: Transaction, table: string): Promise<string[]> {
  const rows = await tx.$queryRaw<{ column_name: string }[]>`
    SELECT column_name FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = ${table}
    ORDER BY ordinal_position`;

  return rows.map((row) => row.column_name);
}

async function copyRows(
  tx: Transaction,
  table: string,
  overrides: Overrides,
  where: Prisma.Sql,
): Promise<void> {
  const columns = await columnsOf(tx, table);
  const values = columns.map(
    (column) => overrides[column] ?? identifier(column),
  );

  await tx.$executeRaw`
    INSERT INTO ${identifier(table)} (${Prisma.join(columns.map(identifier))})
    SELECT ${Prisma.join(values)} FROM ${identifier(table)}
    WHERE ${where}`;
}

function newIdFor(pairs: Array<[string, string]>, column: string): Prisma.Sql {
  const branches = pairs.map(
    ([source, copy]) => Prisma.sql`WHEN ${source}::uuid THEN ${copy}::uuid`,
  );

  return Prisma.sql`CASE ${identifier(column)} ${Prisma.join(branches, ' ')} END`;
}

async function copyEtopsPoints(
  tx: Transaction,
  sourceId: string,
  replacementId: string,
): Promise<void> {
  const points = await tx.flightEtopsPoint.findMany({
    where: { flightId: sourceId },
    select: { id: true },
  });

  if (points.length === 0) {
    return;
  }

  const pairs = points.map((point): [string, string] => [
    point.id,
    randomUUID(),
  ]);
  const sourcePointIds = Prisma.join(
    pairs.map(([source]) => Prisma.sql`${source}::uuid`),
  );

  await copyRows(
    tx,
    'flight_etops_point',
    {
      id: newIdFor(pairs, 'id'),
      flightId: Prisma.sql`${replacementId}::uuid`,
    },
    Prisma.sql`"flightId" = ${sourceId}::uuid`,
  );
  await copyRows(
    tx,
    'flight_etops_diversion_airport',
    { id: Prisma.sql`gen_random_uuid()`, pointId: newIdFor(pairs, 'pointId') },
    Prisma.sql`"pointId" IN (${sourcePointIds})`,
  );
}

export async function copyFlightAsReplacement(
  tx: Transaction,
  sourceId: string,
  replacementId: string,
): Promise<void> {
  const replacement = Prisma.sql`${replacementId}::uuid`;
  const ofSource = Prisma.sql`"flightId" = ${sourceId}::uuid`;

  await copyRows(
    tx,
    'flight',
    { ...FLIGHT_OVERRIDES, id: replacement },
    Prisma.sql`"id" = ${sourceId}::uuid`,
  );

  for (const table of TABLES_KEYED_BY_FLIGHT) {
    const columns = await columnsOf(tx, table);
    const overrides: Overrides = { flightId: replacement };
    if (columns.includes('id')) {
      overrides.id = Prisma.sql`gen_random_uuid()`;
    }

    await copyRows(tx, table, overrides, ofSource);
  }

  await copyEtopsPoints(tx, sourceId, replacementId);

  await copyRows(
    tx,
    'flight_loadsheet',
    {
      id: Prisma.sql`gen_random_uuid()`,
      flightId: replacement,
      finalisedAt: NULL,
    },
    Prisma.sql`${ofSource} AND ("finalisedAt" IS NULL OR "issuedAt" < "finalisedAt")`,
  );
}
