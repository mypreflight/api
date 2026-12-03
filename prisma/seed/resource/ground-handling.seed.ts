import {
  GroundHandlingService,
  GroundHandlingState,
  Prisma,
} from '../../client/client';

export async function loadGroundHandling(
  tx: Prisma.TransactionClient,
): Promise<void> {
  await tx.flightGroundHandling.createMany({
    data: [
      {
        id: '4f1d6a2e-8b3c-4e7a-9d15-2c6b8e0f7a31',
        flightId: '05986dd3-ff01-4112-ad35-ecd85db05c77',
        service: GroundHandlingService.boarding,
        state: GroundHandlingState.performing,
        startedAt: new Date('2026-01-01T12:30:00Z'),
        lastSeenAt: new Date('2026-01-01T12:41:00Z'),
        completedAt: null,
        passengers: {
          done: 142,
          total: 286,
          anchor: { done: 12, at: '2026-01-01T12:33:00.000Z' },
        },
        bagsPercent: 60,
        holds: [
          {
            hold: 'front',
            unit: 'ULDs',
            done: 12,
            total: 20,
            trip: 3,
            trips: 5,
            anchor: { done: 2, at: '2026-01-01T12:34:00.000Z' },
          },
          {
            hold: 'rear',
            unit: 'ULDs',
            done: 16,
            total: 16,
            trip: 4,
            trips: 4,
            anchor: { done: 4, at: '2026-01-01T12:34:00.000Z' },
          },
        ],
      },
      {
        id: '9c2e7b41-5d0a-4f86-b3e9-71a4c8d2e605',
        flightId: '5aada8ba-60c1-4e93-bcee-b59a7c555fdd',
        service: GroundHandlingService.deboarding,
        state: GroundHandlingState.performing,
        startedAt: new Date('2026-01-01T14:44:00Z'),
        lastSeenAt: new Date('2026-01-01T14:50:00Z'),
        completedAt: null,
        passengers: {
          done: 121,
          total: 186,
          anchor: { done: 3, at: '2026-01-01T14:45:00.000Z' },
        },
        bagsPercent: 70,
        holds: [],
      },
    ],
  });
}
