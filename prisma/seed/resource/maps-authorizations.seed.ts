import { Prisma } from '../../client/client';

// The codes and their verifier are in features/auth/auth.maps-token.feature.
const CODE_CHALLENGE = 'FbdxvcLd1kvfC1flb6qMgVX-YXbylwfeLJWhE-3j-No';

export async function loadMapsAuthorizations(
  tx: Prisma.TransactionClient,
): Promise<void> {
  await tx.mapsAuthorization.createMany({
    data: [
      {
        id: '3b8f1d52-94c7-4e0a-8a61-c2f0b7d9e514',
        code: '29a61b36479d846d97dbfaf1bc074ebc164d31ea21ba515f9d097c04b19a3b28',
        codeChallenge: CODE_CHALLENGE,
        userId: 'fcf6f4bc-290d-43a9-843c-409cd47e143d',
        createdAt: new Date('2026-12-27T10:00:00.000Z'),
        expiresAt: new Date('2036-01-01T00:00:00.000Z'),
      },
      {
        id: 'a4d7c9e3-1f26-4b85-b0d3-58e6f2a19c70',
        code: '73bd11fb66e8eb88a734fffce5df2cebecf5744b06f9dabf04b5e7a13dee5559',
        codeChallenge: CODE_CHALLENGE,
        userId: 'fcf6f4bc-290d-43a9-843c-409cd47e143d',
        createdAt: new Date('2026-01-01T10:00:00.000Z'),
        expiresAt: new Date('2026-01-01T10:01:00.000Z'),
      },
    ],
  });
}
