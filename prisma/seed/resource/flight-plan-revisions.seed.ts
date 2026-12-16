import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FlightEventScope, Prisma } from '../../client/client';
import { FlightEventType } from '../../../src/core/domain/events/dto/flight.events';
import { OperationalFlightPlan } from '../../../src/core/provider/simbrief/type/simbrief.types';
import { mapPlanFacts } from '../../../src/modules/flights/model/mapper/simbrief-plan.mapper';
import {
  FlightChangeSource,
  FlightPlanRevisionStatus,
} from '../../../src/modules/flights/model/flight-plan-revision.model';

const DLH83_ID = '7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67';
const OFFERED_REVISION_ID = '5e2a9f71-3c8d-4e06-b1a4-7d9c2f5e8a13';
const OFFERED_FOUND_AT = new Date('2026-01-07T08:12:00.000Z');
const DLH80_PLAN = join(
  __dirname,
  '../../../docker/mock/simbrief/xml.fetcher-123456-2.json',
);
const TWO_DAYS_SECONDS = 2 * 24 * 3600;
const HALF_HOUR_SECONDS = 30 * 60;
const SCHEDULED_TO_ESTIMATED = {
  est_out: 'sched_out',
  est_off: 'sched_off',
  est_on: 'sched_on',
  est_in: 'sched_in',
} as const;

function laterBy(epochSeconds: string | undefined, seconds: number): string {
  return String(Number(epochSeconds) + seconds);
}

function dlh83Plan(): OperationalFlightPlan {
  const plan = JSON.parse(
    readFileSync(DLH80_PLAN, 'utf8'),
  ) as OperationalFlightPlan;
  const times = plan.times as unknown as Record<string, string>;

  plan.params.request_id = '162595445';
  plan.general.release = '1';
  plan.general.flight_number = '83';
  plan.atc = { ...plan.atc, callsign: 'DLH83' };
  plan.aircraft.reg = 'D-AIMK';
  plan.fuel.plan_ramp = '51655';
  plan.weights.payload = '35844';
  plan.weights.est_zfw = '204435';

  for (const [estimated, scheduled] of Object.entries(SCHEDULED_TO_ESTIMATED)) {
    times[scheduled] = laterBy(times[scheduled], TWO_DAYS_SECONDS);
    times[estimated] = times[scheduled];
  }

  return plan;
}

function delayedWithFewerPassengers(
  base: OperationalFlightPlan,
): OperationalFlightPlan {
  const plan = structuredClone(base);
  const times = plan.times as unknown as Record<string, string>;
  const weights = plan.weights as unknown as Record<string, string>;
  const droppedMassKg = 18 * 100;

  plan.params.request_id = '162595446';
  plan.general.release = '2';

  for (const estimated of Object.keys(SCHEDULED_TO_ESTIMATED)) {
    times[estimated] = laterBy(times[estimated], HALF_HOUR_SECONDS);
  }

  weights.pax_count = String(Number(weights.pax_count) - 18);
  weights.payload = String(Number(weights.payload) - droppedMassKg);
  weights.est_zfw = String(Number(weights.est_zfw) - droppedMassKg);

  return plan;
}

function toJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

export async function loadFlightPlanRevisions(
  tx: Prisma.TransactionClient,
): Promise<void> {
  const imported = dlh83Plan();
  const offered = delayedWithFewerPassengers(imported);

  await tx.flightPlanRevision.create({
    data: {
      id: '0d6b1c3e-8a4f-4b2d-9e57-3c1f6a8d2b01',
      flightId: DLH83_ID,
      simbriefRequestId: 162595445,
      release: 1,
      generatedAt: new Date('2026-01-01T00:00:00.000Z'),
      status: FlightPlanRevisionStatus.Imported,
      facts: toJson(mapPlanFacts(imported)),
      foundAt: new Date('2026-01-01T00:00:00.000Z'),
    },
  });

  await tx.flightPlanRevision.create({
    data: {
      id: OFFERED_REVISION_ID,
      flightId: DLH83_ID,
      simbriefRequestId: 162595446,
      release: 2,
      generatedAt: new Date('2026-01-07T08:10:00.000Z'),
      status: FlightPlanRevisionStatus.Pending,
      facts: toJson(mapPlanFacts(offered)),
      plan: toJson(offered),
      foundAt: OFFERED_FOUND_AT,
    },
  });

  await tx.flightEvent.create({
    data: {
      id: '3f8c2a6e-5d1b-4e9a-8c47-2b6d0e9f1a35',
      flightId: DLH83_ID,
      type: FlightEventType.FlightPlanRevisionWasFound,
      scope: FlightEventScope.system,
      payload: {
        source: FlightChangeSource.Simbrief,
        release: 2,
        revisionId: OFFERED_REVISION_ID,
      },
      createdAt: OFFERED_FOUND_AT,
    },
  });
}
