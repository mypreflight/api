import { generateKeyPairSync } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { JwtTokenVerifier } from './jwt-token.verifier';
import {
  JwtTokenType,
  JwtUser,
} from '../../../modules/auth/infra/http/request/jwt-user.dto';
import { CannotUseTokenTypeError } from '../../../modules/auth/model/error/auth.error';
import { SessionClient } from '../../../modules/auth/model/session-client.model';

const { privateKey, publicKey } = generateKeyPairSync('ec', {
  namedCurve: 'P-256',
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

const claims = {
  sub: 'e181d983-3b69-4be2-864e-2a7596217ddf',
  session: '11111111-2222-4333-8444-555555555555',
  name: 'John Doe',
  email: 'admin@example.com',
  role: 'admin',
};

describe('JwtTokenVerifier', () => {
  const jwtService = new JwtService({ privateKey, publicKey });
  const config = new ConfigService({ JWT_PUBLIC_KEY: publicKey });
  const verifier = new JwtTokenVerifier(jwtService, config);

  function sign(payload: Partial<JwtUser>): Promise<string> {
    return jwtService.signAsync(payload, { algorithm: 'ES256' });
  }

  it('accepts an access token signed with our key', async () => {
    const token = await sign({
      ...claims,
      client: SessionClient.Transponder,
      type: JwtTokenType.Access,
    });

    await expect(
      verifier.verify(token, JwtTokenType.Access),
    ).resolves.toMatchObject({
      sub: claims.sub,
      client: SessionClient.Transponder,
      type: JwtTokenType.Access,
    });
  });

  it('treats a token without a client as the browser', async () => {
    const token = await sign({ ...claims, type: JwtTokenType.Access });

    await expect(
      verifier.verify(token, JwtTokenType.Access),
    ).resolves.toMatchObject({ client: SessionClient.Web });
  });

  it('refuses a token of the other type', async () => {
    const token = await sign({ ...claims, type: JwtTokenType.Refresh });

    await expect(verifier.verify(token, JwtTokenType.Access)).rejects.toThrow(
      CannotUseTokenTypeError,
    );
  });

  it('refuses an HS256 token signed over our public key', async () => {
    const token = await jwtService.signAsync(
      { ...claims, type: JwtTokenType.Access },
      { algorithm: 'HS256', secret: publicKey, privateKey: undefined },
    );

    await expect(verifier.verify(token, JwtTokenType.Access)).rejects.toThrow();
  });

  it('verifies with ES256 only', async () => {
    const verifyAsync = jest.spyOn(jwtService, 'verifyAsync');
    const token = await sign({ ...claims, type: JwtTokenType.Access });

    await verifier.verify(token, JwtTokenType.Access);

    expect(verifyAsync).toHaveBeenCalledWith(token, {
      publicKey,
      algorithms: ['ES256'],
    });
  });
});
