import { SyncCabinLayoutsCommandHandler } from './sync-cabin-layouts.command';
import { AerolopaClient } from '../../../../core/provider/aerolopa/client/aerolopa.client';
import { AerolopaLayout } from '../../../../core/provider/aerolopa/type/aerolopa.types';
import { CabinLayoutsRepository } from '../../infra/database/repository/cabin-layouts.repository';
import { CabinLayoutIndexEmptyError } from '../../model/error/cabin-layout.error';

function setUp(layouts: AerolopaLayout[]) {
  const aerolopaClient = {
    listLayouts: jest
      .fn()
      .mockResolvedValue({ count: layouts.length, layouts }),
  };
  const repository = {
    findAllIds: jest.fn().mockResolvedValue(['lh-32n', 'lh-74h']),
    findRetiredIds: jest.fn().mockResolvedValue([]),
    upsertMany: jest.fn().mockResolvedValue(undefined),
    retireAllExcept: jest.fn().mockResolvedValue(0),
  };

  const handler = new SyncCabinLayoutsCommandHandler(
    aerolopaClient as unknown as AerolopaClient,
    repository as unknown as CabinLayoutsRepository,
  );

  return { handler, repository };
}

describe('SyncCabinLayoutsCommandHandler', () => {
  it('leaves the catalogue as it is when AeroLOPA lists no layouts', async () => {
    const { handler, repository } = setUp([]);

    await expect(handler.execute()).rejects.toThrow(CabinLayoutIndexEmptyError);
    expect(repository.upsertMany).not.toHaveBeenCalled();
    expect(repository.retireAllExcept).not.toHaveBeenCalled();
  });

  it('leaves the catalogue as it is when no listed entry can be read as a layout', async () => {
    const { handler, repository } = setUp([
      { id: '', airlineIata: '', aircraftIata: '', variant: null },
    ]);

    await expect(handler.execute()).rejects.toThrow(CabinLayoutIndexEmptyError);
    expect(repository.retireAllExcept).not.toHaveBeenCalled();
  });

  it('catalogues a layout AeroLOPA lists with its upper deck as one layout', async () => {
    const { handler, repository } = setUp([
      { id: 'lh-32n', airlineIata: 'LH', aircraftIata: '32N', variant: null },
      { id: 'lh-74h', airlineIata: 'LH', aircraftIata: '74H', variant: null },
      { id: 'lh-74h-u', airlineIata: 'LH', aircraftIata: '74H', variant: 'u' },
    ]);

    const result = await handler.execute();

    expect(result).toEqual({
      reported: 3,
      catalogued: 2,
      created: 0,
      retired: 0,
      restored: 0,
      skipped: 0,
    });
    expect(repository.retireAllExcept).toHaveBeenCalledWith(
      ['lh-32n', 'lh-74h'],
      expect.any(Date),
    );
  });
});
