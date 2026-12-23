import { Prisma } from '../../client/client';
import { flyLanding, flyTakeoff } from './flight-profile/profile-flight';
import { GeoPoint, RunwayEnds } from './flight-profile/runway-frame';
import {
  recordAsTransponder,
  RecordedChunk,
} from './flight-profile/transponder-recording';

type RecordedRunway = [icaoCode: string, designator: string, opposite: string];

type RecordedLanding = {
  runway: RecordedRunway;
  touchdownAt: Date;
};

type RecordedFlight = {
  flightId: string;
  departure: RecordedRunway;
  liftoffAt: Date;
  landing: RecordedLanding | null;
};

const FEET_PER_METRE = 3.28084;
const TRANSPONDER_VERSION = '1.14.0';
const SIMULATOR = 'SunRise 12.1';

const RECORDED_FLIGHTS: RecordedFlight[] = [
  {
    flightId: '48760636-9520-4863-b32f-f3618556feb7',
    departure: ['EDDF', '07C', '25C'],
    liftoffAt: new Date('2026-01-01T18:00:00Z'),
    landing: {
      runway: ['KJFK', '31L', '13R'],
      touchdownAt: new Date('2026-01-02T02:30:00Z'),
    },
  }, // LH40 Closed
  {
    flightId: 'b88f1c0d-3a55-4ce0-9f7b-1c2d3e4f5a6b',
    departure: ['EDDF', '25C', '07C'],
    liftoffAt: new Date('2026-01-01T09:55:00Z'),
    landing: null,
  }, // LH880 InCruise
];

async function runwayEnds(
  tx: Prisma.TransactionClient,
  icaoCode: string,
  designator: string,
  opposite: string,
): Promise<RunwayEnds> {
  const threshold = await tx.runway.findFirstOrThrow({
    where: { designator, airport: { icaoCode } },
  });
  const far = await tx.runway.findFirstOrThrow({
    where: { designator: opposite, airport: { icaoCode } },
  });

  if (threshold.width === null) {
    throw new Error(
      `Runway ${designator} at ${icaoCode} is seeded without a width.`,
    );
  }

  return {
    threshold: threshold.coordinates as GeoPoint,
    opposite: far.coordinates as GeoPoint,
    elevationFt: Math.round((threshold.elevation ?? 0) * FEET_PER_METRE),
    widthM: threshold.width,
  };
}

// Flying a profile takes a moment, and the functional suite reseeds many
// times in one run; the runways it is flown on are seeded constants.
const recorded = new Map<string, RecordedChunk[]>();

async function recordFlight(
  tx: Prisma.TransactionClient,
  flight: RecordedFlight,
): Promise<RecordedChunk[]> {
  const kept = recorded.get(flight.flightId);

  if (kept !== undefined) {
    return kept;
  }

  const departure = await runwayEnds(tx, ...flight.departure);
  const chunks = recordAsTransponder(flyTakeoff(departure, flight.liftoffAt));

  if (flight.landing !== null) {
    const arrival = await runwayEnds(tx, ...flight.landing.runway);
    chunks.push(
      ...recordAsTransponder(flyLanding(arrival, flight.landing.touchdownAt)),
    );
  }

  recorded.set(flight.flightId, chunks);

  return chunks;
}

export async function loadFlightProfiles(
  tx: Prisma.TransactionClient,
): Promise<void> {
  for (const flight of RECORDED_FLIGHTS) {
    const chunks = await recordFlight(tx, flight);

    await tx.flightProfileChunk.createMany({
      data: chunks.map((chunk) => ({
        flightId: flight.flightId,
        startedAt: chunk.startedAt,
        receivedAt: chunk.receivedAt,
        transponderVersion: TRANSPONDER_VERSION,
        simulator: SIMULATOR,
        sampleCount: chunk.samples.offsetMs.length,
        samples: chunk.samples,
        touchdowns: chunk.touchdowns,
      })),
    });
  }
}
