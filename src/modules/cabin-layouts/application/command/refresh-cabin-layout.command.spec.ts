import {
  RefreshCabinLayoutCommand,
  RefreshCabinLayoutCommandHandler,
} from './refresh-cabin-layout.command';
import { AerolopaClient } from '../../../../core/provider/aerolopa/client/aerolopa.client';
import { AerolopaSeatMap } from '../../../../core/provider/aerolopa/type/aerolopa.types';
import { CabinLayoutsRepository } from '../../infra/database/repository/cabin-layouts.repository';
import { SeatPositionsWithdrawnError } from '../../model/error/cabin-layout.error';
import { seat, seatMap } from '../../model/mapper/seat-map.fixture';

const withoutPositions = seatMap('kl-738', {
  seats: [
    {
      ...seat('01A', 'business'),
      x: null,
      y: null,
      width: null,
      height: null,
      rotation: null,
      reversed: null,
    },
  ],
});

function setUp(
  fetched: AerolopaSeatMap,
  newestRevision: number | null,
  storedHasSeatPositions: boolean,
) {
  const aerolopaClient = { getSeatMap: jest.fn().mockResolvedValue(fetched) };
  const repository = {
    findById: jest
      .fn()
      .mockResolvedValue({ id: 'kl-738', sourceSlugs: ['kl-738'] }),
    findNewestVersionHash: jest
      .fn()
      .mockResolvedValue(newestRevision === null ? null : 'stored'),
    findNewestRevision: jest.fn().mockResolvedValue(newestRevision),
    hasSeatPositions: jest.fn().mockResolvedValue(storedHasSeatPositions),
    createVersion: jest.fn().mockResolvedValue(undefined),
  };

  const handler = new RefreshCabinLayoutCommandHandler(
    aerolopaClient as unknown as AerolopaClient,
    repository as unknown as CabinLayoutsRepository,
  );

  return { handler, repository };
}

describe('RefreshCabinLayoutCommandHandler', () => {
  it('keeps a revision with seat positions when AeroLOPA publishes the cabin without them', async () => {
    const { handler, repository } = setUp(withoutPositions, 1, true);

    await expect(
      handler.execute(new RefreshCabinLayoutCommand('kl-738')),
    ).rejects.toThrow(new SeatPositionsWithdrawnError('kl-738', 1));
    expect(repository.hasSeatPositions).toHaveBeenCalledWith('kl-738', 1);
    expect(repository.createVersion).not.toHaveBeenCalled();
  });

  it('stores a changed cabin without seat positions over a revision that has none', async () => {
    const { handler, repository } = setUp(withoutPositions, 1, false);

    await expect(
      handler.execute(new RefreshCabinLayoutCommand('kl-738')),
    ).resolves.toEqual({ layoutId: 'kl-738', changed: true, revision: 2 });
    expect(repository.createVersion).toHaveBeenCalledTimes(1);
  });

  it('stores the first revision of a cabin without seat positions', async () => {
    const { handler, repository } = setUp(withoutPositions, null, false);

    await expect(
      handler.execute(new RefreshCabinLayoutCommand('kl-738')),
    ).resolves.toEqual({ layoutId: 'kl-738', changed: true, revision: 1 });
    expect(repository.hasSeatPositions).not.toHaveBeenCalled();
  });

  it('stores a cabin with seat positions over a revision that has them', async () => {
    const { handler } = setUp(
      seatMap('kl-738', { seats: [seat('01A', 'business')] }),
      1,
      true,
    );

    await expect(
      handler.execute(new RefreshCabinLayoutCommand('kl-738')),
    ).resolves.toEqual({ layoutId: 'kl-738', changed: true, revision: 2 });
  });
});
