import {
  SignInWithDiscordCommand,
  SignInWithDiscordHandler,
} from './sign-in-with-discord.command';
import { DiscordAccountNotLinkedError } from '../../model/error/discord-auth.error';
import { UserRole } from '../../../users/model/user-role';

const DISCORD_ID = '100000000000000100';
const TOKENS = { accessToken: 'access', refreshToken: 'refresh' };

describe('SignInWithDiscordHandler', () => {
  let users: { findByDiscordId: jest.Mock };
  let discord: { exchangeCode: jest.Mock; getCurrentUser: jest.Mock };
  let sessions: { open: jest.Mock };
  let handler: SignInWithDiscordHandler;

  function command() {
    return new SignInWithDiscordCommand(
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
    sessions = { open: jest.fn().mockResolvedValue(TOKENS) };
    handler = new SignInWithDiscordHandler(
      users as never,
      discord as never,
      sessions as never,
    );
  });

  it('signs a pilot in', async () => {
    const pilot = { id: 'pilot', role: UserRole.CabinCrew };
    users.findByDiscordId.mockResolvedValue(pilot);

    await expect(handler.execute(command())).resolves.toEqual(TOKENS);
    expect(sessions.open).toHaveBeenCalledWith(pilot);
  });

  it('refuses a Discord account nobody linked', async () => {
    users.findByDiscordId.mockResolvedValue(null);

    await expect(handler.execute(command())).rejects.toThrow(
      DiscordAccountNotLinkedError,
    );
    expect(sessions.open).not.toHaveBeenCalled();
  });

  it.each([UserRole.Operations, UserRole.Admin])(
    'refuses a Discord account linked to %s',
    async (role) => {
      users.findByDiscordId.mockResolvedValue({ id: 'staff', role });

      await expect(handler.execute(command())).rejects.toThrow(
        DiscordAccountNotLinkedError,
      );
      expect(sessions.open).not.toHaveBeenCalled();
    },
  );
});
