import { FlightLoadsheetsRepository } from './flight-loadsheets.repository';
import { Loadsheet } from '../../../model/loadsheet.model';
import { LoadsheetRevisionConflictError } from '../../../model/error/flight.error';
import { Prisma } from 'prisma/client/client';

const FLIGHT_ID = '7105891a-8008-4b47-b473-c81c97615ad7';
const ACTOR_ID = 'f0c1a2b3-4d5e-4f60-9a1b-2c3d4e5f6a7b';
const LOADSHEET_ID = 'ce2a3f26-6f0a-4a0e-9a1b-2f5c0a9f7b31';

function loadsheet(overrides: Partial<Loadsheet> = {}): Loadsheet {
  return {
    flightCrew: { pilots: 2, reliefPilots: 0, cabinCrew: 4 },
    passengers: 174,
    cargo: 1.9,
    payload: 19.3,
    zeroFuelWeight: 60.7,
    blockFuel: 11.9,
    ...overrides,
  } as Loadsheet;
}

function prismaWith(currentRevision: number | null) {
  return {
    flightLoadsheet: {
      findFirst: jest
        .fn()
        .mockResolvedValue(
          currentRevision === null ? null : { revision: currentRevision },
        ),
      create: jest.fn().mockResolvedValue({}),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
  };
}

describe('FlightLoadsheetsRepository', () => {
  it('issues the first loadsheet as revision 1', async () => {
    const prisma = prismaWith(null);
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await repository.issueRevision(FLIGHT_ID, loadsheet(), ACTOR_ID);

    const { data } = prisma.flightLoadsheet.create.mock.calls[0][0];
    expect(data.revision).toBe(1);
    expect(data.finalisedAt).toBeNull();
    expect(data.flightId).toBe(FLIGHT_ID);
    expect(data.issuedById).toBe(ACTOR_ID);
  });

  it('issues the next revision after the current one', async () => {
    const prisma = prismaWith(2);
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await repository.issueRevision(FLIGHT_ID, loadsheet(), ACTOR_ID);

    const { data } = prisma.flightLoadsheet.create.mock.calls[0][0];
    expect(data.revision).toBe(3);
  });

  it('issues an edited final as the next revision, final from the moment it is issued', async () => {
    const prisma = prismaWith(4);
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await repository.issueFinal(FLIGHT_ID, loadsheet(), ACTOR_ID);

    const { data } = prisma.flightLoadsheet.create.mock.calls[0][0];
    expect(data.revision).toBe(5);
    expect(data.finalisedAt).toBeInstanceOf(Date);
    expect(data.finalisedAt).toBe(data.issuedAt);
  });

  it('marks an issued revision as the final one', async () => {
    const prisma = prismaWith(null);
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await repository.markFinal(LOADSHEET_ID);

    expect(prisma.flightLoadsheet.updateMany).toHaveBeenCalledWith({
      where: { id: LOADSHEET_ID, finalisedAt: null },
      data: { finalisedAt: expect.any(Date) },
    });
  });

  it('reports a revision that is already final as a conflict', async () => {
    const prisma = prismaWith(null);
    prisma.flightLoadsheet.updateMany = jest
      .fn()
      .mockResolvedValue({ count: 0 });
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await expect(repository.markFinal(LOADSHEET_ID)).rejects.toThrow(
      LoadsheetRevisionConflictError,
    );
  });

  it('reports a second final for the flight as a conflict', async () => {
    const prisma = prismaWith(null);
    prisma.flightLoadsheet.updateMany = jest.fn().mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('unique', {
        code: 'P2002',
        clientVersion: '7',
      }),
    );
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await expect(repository.markFinal(LOADSHEET_ID)).rejects.toThrow(
      LoadsheetRevisionConflictError,
    );
  });

  it('writes no fuel figures when the loadsheet carries no breakdown', async () => {
    const prisma = prismaWith(null);
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await repository.issueRevision(FLIGHT_ID, loadsheet(), ACTOR_ID);

    const { data } = prisma.flightLoadsheet.create.mock.calls[0][0];
    expect(data.fuelBlock).toBeNull();
    expect(data.fuelTankering).toBeNull();
  });

  it('writes a count per cabin of the passenger breakdown', async () => {
    const prisma = prismaWith(null);
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await repository.issueRevision(
      FLIGHT_ID,
      loadsheet({ passengersByCabin: { business: 24, economy: 150 } }),
      ACTOR_ID,
    );

    const { data } = prisma.flightLoadsheet.create.mock.calls[0][0];
    expect(data.businessPassengers).toBe(24);
    expect(data.economyPassengers).toBe(150);
    expect(data.firstPassengers).toBeNull();
    expect(data.premiumEconomyPassengers).toBeNull();
  });

  it('reports a revision claimed concurrently as a conflict', async () => {
    const prisma = prismaWith(1);
    prisma.flightLoadsheet.create = jest.fn().mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('unique', {
        code: 'P2002',
        clientVersion: '7',
      }),
    );
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await expect(
      repository.issueRevision(FLIGHT_ID, loadsheet(), ACTOR_ID),
    ).rejects.toThrow(LoadsheetRevisionConflictError);
  });

  it('lets an unrelated database failure through', async () => {
    const prisma = prismaWith(1);
    const failure = new Error('connection lost');
    prisma.flightLoadsheet.create = jest.fn().mockRejectedValue(failure);
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await expect(
      repository.issueRevision(FLIGHT_ID, loadsheet(), ACTOR_ID),
    ).rejects.toThrow(failure);
  });

  it('records a cabin split only on a loadsheet that carries none', async () => {
    const prisma = prismaWith(null);
    const repository = new FlightLoadsheetsRepository(prisma as never);

    await repository.recordCabinSplit(LOADSHEET_ID, {
      business: 24,
      economy: 126,
    });

    expect(prisma.flightLoadsheet.updateMany).toHaveBeenCalledWith({
      where: {
        id: LOADSHEET_ID,
        firstPassengers: null,
        businessPassengers: null,
        premiumEconomyPassengers: null,
        economyPassengers: null,
      },
      data: {
        firstPassengers: null,
        businessPassengers: 24,
        premiumEconomyPassengers: null,
        economyPassengers: 126,
      },
    });
  });
});
