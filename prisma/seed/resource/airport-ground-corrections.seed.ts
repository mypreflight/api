import { GroundSection, Prisma } from '../../client/client';
import { USER_IDS } from './users.seed';

/** One correction at Warsaw in each state the import can leave it in. */
export async function loadAirportGroundCorrections(
  tx: Prisma.TransactionClient,
): Promise<void> {
  const warsaw = await tx.airport.findUniqueOrThrow({
    where: { icaoCode: 'EPWA' },
    select: { id: true },
  });

  // The windsock, moved from where OpenStreetMap still has it.
  const windsock: Prisma.AirportGroundCorrectionCreateManyInput = {
    id: '0b6ff0a5-8c39-4b1f-9d0c-6f0f2f3c7b51',
    airportId: warsaw.id,
    section: GroundSection.windsocks,
    elementId: 'node/6213410524',
    lines: [[[20.953105, 52.170842]]],
    importedLines: [[[20.952918, 52.170908]]],
    correctedAt: new Date('2026-12-23T12:50:00.000Z'),
    correctedById: USER_IDS.alice,
  };

  // A holding point OpenStreetMap has moved since it was corrected.
  const holdingPoint: Prisma.AirportGroundCorrectionCreateManyInput = {
    id: '1d2f7a90-54a7-4b7e-8a52-3f7f0a3f9c14',
    airportId: warsaw.id,
    section: GroundSection.holdingPoints,
    elementId: 'node/31723891',
    lines: [[[20.946121, 52.17032]]],
    importedLines: [[[20.946361, 52.17056]]],
    correctedAt: new Date('2026-12-23T12:45:00.000Z'),
    correctedById: USER_IDS.alice,
  };

  // A PAPI OpenStreetMap no longer holds.
  const papi: Prisma.AirportGroundCorrectionCreateManyInput = {
    id: '2e4c8b13-7f0d-4c61-b9d5-8a6e1b2c4d77',
    airportId: warsaw.id,
    section: GroundSection.papis,
    elementId: 'node/6213410500',
    lines: [[[20.976912, 52.156204]]],
    importedLines: [[[20.976704, 52.156311]]],
    correctedAt: new Date('2026-12-23T12:40:00.000Z'),
    correctedById: USER_IDS.alice,
  };

  await tx.airportGroundCorrection.createMany({
    data: [windsock, holdingPoint, papi],
  });
}
