import { readFileSync } from 'fs';
import { join } from 'path';
import { GroundDetail } from '../../../src/modules/airports/model/ground-detail.model';
import { packGroundDetail } from '../../../src/modules/airports/model/mapper/ground-detail.mapper';
import { Prisma } from '../../client/client';

/**
 * OpenStreetMap's own data, as the reader answered it on 23 December 2026.
 * Every other airport is seeded without its ground detail, as most airports are
 * until Operations import it.
 */
const PULLED_AT = new Date('2026-12-23T12:32:00.000Z');

function readGroundDetail(icaoCode: string): GroundDetail {
  const file = join(
    __dirname,
    'airport-data',
    'ground-detail',
    `${icaoCode.toLowerCase()}.json`,
  );

  return JSON.parse(readFileSync(file, 'utf8')) as GroundDetail;
}

export async function loadAirportGroundDetails(
  tx: Prisma.TransactionClient,
): Promise<void> {
  const airports = await tx.airport.findMany({
    where: { icaoCode: { in: ['EDDF', 'EPWA'] } },
    select: { id: true, icaoCode: true },
  });

  await tx.airportGroundDetail.createMany({
    data: airports.map(({ id, icaoCode }) => ({
      airportId: id,
      pulledAt: PULLED_AT,
      detail: packGroundDetail(readGroundDetail(icaoCode)),
    })),
  });
}
