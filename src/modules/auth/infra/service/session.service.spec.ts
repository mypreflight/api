import { SessionService } from './session.service';
import { SessionClient } from '../../model/session-client.model';
import { TransponderNeedsPilotError } from '../../model/error/auth.error';
import { UserRole } from '../../../users/model/user-role.model';
import { GetUserDto } from '../../../users/infra/http/request/get-user.dto';

const SESSION_ID = '5b1f8a52-0f43-4b8e-9d0f-6f3c9a2d7e11';

function userWithRole(role: UserRole): GetUserDto {
  return {
    id: 'e181d983-3b69-4be2-864e-2a7596217ddf',
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    role,
  } as GetUserDto;
}

describe('SessionService', () => {
  let jwtService: { signAsync: jest.Mock };
  let sessions: {
    create: jest.Mock;
    findById: jest.Mock;
    update: jest.Mock;
    removeSession: jest.Mock;
  };
  let service: SessionService;

  beforeEach(() => {
    jwtService = { signAsync: jest.fn().mockResolvedValue('signed-token') };
    sessions = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn().mockResolvedValue(1),
      removeSession: jest.fn(),
    };
    service = new SessionService(jwtService as never, sessions as never);
  });

  describe('open', () => {
    it('opens a Transponder session for a pilot', async () => {
      await expect(
        service.open(
          userWithRole(UserRole.CabinCrew),
          SessionClient.Transponder,
          'SIM-PC',
        ),
      ).resolves.toEqual({
        accessToken: 'signed-token',
        refreshToken: 'signed-token',
      });
      expect(sessions.create).toHaveBeenCalledWith(
        expect.objectContaining({ client: SessionClient.Transponder }),
      );
    });

    it.each([UserRole.Operations, UserRole.Admin])(
      'refuses a Transponder session for %s',
      async (role) => {
        await expect(
          service.open(userWithRole(role), SessionClient.Transponder, 'SIM-PC'),
        ).rejects.toThrow(TransponderNeedsPilotError);
        expect(sessions.create).not.toHaveBeenCalled();
      },
    );

    it.each([UserRole.Operations, UserRole.Admin])(
      'opens a browser session for %s',
      async (role) => {
        await service.open(userWithRole(role));

        expect(sessions.create).toHaveBeenCalledWith(
          expect.objectContaining({ client: SessionClient.Web }),
        );
      },
    );
  });

  describe('renew', () => {
    it('renews the Transponder session of a pilot', async () => {
      const user = userWithRole(UserRole.CabinCrew);
      sessions.findById.mockResolvedValue({
        userId: user.id,
        client: SessionClient.Transponder,
      });

      await service.renew(user, SESSION_ID);

      expect(sessions.update).toHaveBeenCalled();
      expect(sessions.removeSession).not.toHaveBeenCalled();
    });

    it.each([UserRole.Operations, UserRole.Admin])(
      'ends the Transponder session of %s instead of renewing it',
      async (role) => {
        const user = userWithRole(role);
        sessions.findById.mockResolvedValue({
          userId: user.id,
          client: SessionClient.Transponder,
        });

        await expect(service.renew(user, SESSION_ID)).rejects.toThrow(
          TransponderNeedsPilotError,
        );
        expect(sessions.removeSession).toHaveBeenCalledWith(SESSION_ID);
        expect(sessions.update).not.toHaveBeenCalled();
      },
    );

    it('renews the browser session of operations', async () => {
      const user = userWithRole(UserRole.Operations);
      sessions.findById.mockResolvedValue({
        userId: user.id,
        client: SessionClient.Web,
      });

      await service.renew(user, SESSION_ID);

      expect(sessions.update).toHaveBeenCalled();
    });
  });
});
