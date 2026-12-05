import {
  VerifyDiscordSignInHandler,
  VerifyDiscordSignInQuery,
} from './verify-discord-sign-in.query';
import { DiscordAccountNotLinkedError } from '../../model/error/discord-auth.error';
import { UserRole } from '../../../users/model/user-role.model';

const DISCORD_ID = '100000000000000100';

describe('VerifyDiscordSignInHandler', () => {
  let users: { findByDiscordId: jest.Mock };
  let discord: { exchangeCode: jest.Mock; getCurrentUser: jest.Mock };
  let handler: VerifyDiscordSignInHandler;

  function query() {
    return new VerifyDiscordSignInQuery(
      'valid-code',
      'http://localhost:5173/auth/discord/callback',
      'verifier',
    );
  }

  beforeEach(() => {
    users = { findByDiscordId: jest.fn() };
    discord = {
      exchangeCode: jest.fn().mockResolvedValue({ accessToken: 'discord' }),
      getCurrentUser: jest.fn().mockResolvedValue({ discordId: DISCORD_ID }),
    };
    handler = new VerifyDiscordSignInHandler(users as never, discord as never);
  });

  it('returns the pilot who linked the Discord account', async () => {
    const pilot = { id: 'pilot', role: UserRole.CabinCrew };
    users.findByDiscordId.mockResolvedValue(pilot);

    await expect(handler.execute(query())).resolves.toBe(pilot);
    expect(discord.exchangeCode).toHaveBeenCalledWith(
      'valid-code',
      'http://localhost:5173/auth/discord/callback',
      'verifier',
    );
    expect(users.findByDiscordId).toHaveBeenCalledWith(DISCORD_ID);
  });

  it('refuses a Discord account nobody linked', async () => {
    users.findByDiscordId.mockResolvedValue(null);

    await expect(handler.execute(query())).rejects.toThrow(
      DiscordAccountNotLinkedError,
    );
  });

  it.each([UserRole.Operations, UserRole.Admin])(
    'refuses a Discord account linked to %s',
    async (role) => {
      users.findByDiscordId.mockResolvedValue({ id: 'staff', role });

      await expect(handler.execute(query())).rejects.toThrow(
        DiscordAccountNotLinkedError,
      );
    },
  );
});
