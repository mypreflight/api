import { Prisma } from '../../client/client';
import { flyLanding, flyTakeoff } from './flight-profile/profile-flight';
import { GeoPoint, RunwayEnds } from './flight-profile/runway-frame';
import { recordAsTransponder } from './flight-profile/transponder-recording';

type RecordedFlight = {
  flightId: string;
  departure: [icaoCode: string, designator: string, opposite: string];
  arrival: [icaoCode: string, designator: string, opposite: string];
  liftoffAt: Date;
  touchdownAt: Date;
};

const FEET_PER_METRE = 3.28084;
const TRANSPONDER_VERSION = '1.14.0';
const SIMULATOR = 'SunRise 12.1';

const RECORDED_FLIGHTS: RecordedFlight[] = [
  {
    flightId: '48760636-9520-4863-b32f-f3618556feb7',
    departure: ['EDDF', '07C', '25C'],
    arrival: ['KJFK', '31L', '13R'],
    liftoffAt: new Date('2026-01-01T18:00:00Z'),
    touchdownAt: new Date('2026-01-02T02:30:00Z'),
  },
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
  return {
    threshold: threshold.coordinates as GeoPoint,
    opposite: far.coordinates as GeoPoint,
    elevationFt: Math.round((threshold.elevation ?? 0) * FEET_PER_METRE),
    widthM: threshold.width,
  };
}

export async function loadFlightProfiles(
  tx: Prisma.TransactionClient,
): Promise<void> {
  for (const flight of RECORDED_FLIGHTS) {
    const departure = await runwayEnds(tx, ...flight.departure);
    const arrival = await runwayEnds(tx, ...flight.arrival);
    const chunks = [
      ...recordAsTransponder(flyTakeoff(departure, flight.liftoffAt)),
      ...recordAsTransponder(flyLanding(arrival, flight.touchdownAt)),
    ];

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
