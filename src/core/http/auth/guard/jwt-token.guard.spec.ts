import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  AccessTokenGuard,
  JwtTokenGuard,
  RefreshTokenGuard,
} from './jwt-token.guard';
import { IS_PUBLIC_KEY } from '../decorator/skip-auth.decorator';
import { USES_REFRESH_TOKEN_KEY } from '../decorator/uses-refresh-token.decorator';

function contextFor(
  metadata: Record<string, boolean>,
  authorization?: string,
): ExecutionContext {
  const handler = () => undefined;
  Reflect.defineMetadata(IS_PUBLIC_KEY, metadata[IS_PUBLIC_KEY], handler);
  Reflect.defineMetadata(
    USES_REFRESH_TOKEN_KEY,
    metadata[USES_REFRESH_TOKEN_KEY],
    handler,
  );

  return {
    getHandler: () => handler,
    getClass: () => class {},
    switchToHttp: () => ({
      getRequest: () => ({ headers: { authorization } }),
    }),
  } as unknown as ExecutionContext;
}

describe('JwtTokenGuard', () => {
  let accessTokenGuard: { canActivate: jest.Mock };
  let refreshTokenGuard: { canActivate: jest.Mock };
  let guard: JwtTokenGuard;

  beforeEach(() => {
    accessTokenGuard = { canActivate: jest.fn().mockResolvedValue(true) };
    refreshTokenGuard = { canActivate: jest.fn().mockResolvedValue(true) };
    guard = new JwtTokenGuard(
      new Reflector(),
      accessTokenGuard as unknown as AccessTokenGuard,
      refreshTokenGuard as unknown as RefreshTokenGuard,
    );
  });

  it('checks an ordinary endpoint with the access token strategy', async () => {
    await expect(
      guard.canActivate(contextFor({}, 'Bearer token')),
    ).resolves.toBe(true);

    expect(accessTokenGuard.canActivate).toHaveBeenCalled();
    expect(refreshTokenGuard.canActivate).not.toHaveBeenCalled();
  });

  it('checks the refresh endpoint with the refresh token strategy', async () => {
    await guard.canActivate(
      contextFor({ [USES_REFRESH_TOKEN_KEY]: true }, 'Bearer token'),
    );

    expect(refreshTokenGuard.canActivate).toHaveBeenCalled();
    expect(accessTokenGuard.canActivate).not.toHaveBeenCalled();
  });

  it('lets a public endpoint through without a token', async () => {
    await expect(
      guard.canActivate(contextFor({ [IS_PUBLIC_KEY]: true })),
    ).resolves.toBe(true);

    expect(accessTokenGuard.canActivate).not.toHaveBeenCalled();
  });

  it('still checks a token sent to a public endpoint', async () => {
    await guard.canActivate(
      contextFor({ [IS_PUBLIC_KEY]: true }, 'Bearer token'),
    );

    expect(accessTokenGuard.canActivate).toHaveBeenCalled();
  });

  it('checks an ordinary endpoint even without a token, so it is refused', async () => {
    await guard.canActivate(contextFor({}));

    expect(accessTokenGuard.canActivate).toHaveBeenCalled();
  });
});
