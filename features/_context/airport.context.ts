import { AfterAll, Then } from '@cucumber/cucumber';
import { strict as assert } from 'node:assert';
import { PrismaService } from '../../src/core/provider/prisma/prisma.service';

const prisma = new PrismaService();

async function monitorsWeather(icaoCode: string): Promise<boolean> {
  const airport = await prisma.airport.findFirstOrThrow({
    where: { icaoCode },
    select: { monitorWeather: true },
  });

  return airport.monitorWeather;
}

Then(
  'the weather at {string} should be monitored',
  async (icaoCode: string) => {
    assert.equal(await monitorsWeather(icaoCode), true);
  },
);

Then(
  'the weather at {string} should not be monitored',
  async (icaoCode: string) => {
    assert.equal(await monitorsWeather(icaoCode), false);
  },
);

AfterAll(async () => {
  await prisma.$disconnect();
});
