import { LocalStrategy } from './local.strategy';
import { VerifyCredentialsQuery } from '../../../application/query/verify-credentials.query';
import { InvalidCredentialsError } from '../../../model/error/auth.error';

describe('LocalStrategy', () => {
  let queryBus: { execute: jest.Mock };
  let strategy: LocalStrategy;

  beforeEach(() => {
    queryBus = { execute: jest.fn() };
    strategy = new LocalStrategy(queryBus as never);
  });

  it('returns the user whose credentials match', async () => {
    const user = { id: 'admin', role: 'Admin' };
    queryBus.execute.mockResolvedValue(user);

    await expect(
      strategy.validate('admin@example.com', 'P@$$w0rd'),
    ).resolves.toBe(user);
    expect(queryBus.execute).toHaveBeenCalledWith(
      new VerifyCredentialsQuery('admin@example.com', 'P@$$w0rd'),
    );
  });

  it('passes on the refusal of credentials that do not match', async () => {
    queryBus.execute.mockRejectedValue(new InvalidCredentialsError());

    await expect(
      strategy.validate('admin@example.com', 'wrong'),
    ).rejects.toThrow(InvalidCredentialsError);
  });
});
