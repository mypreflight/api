import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class StartMapsAuthorizationRequest {
  @ApiProperty({
    description:
      'PKCE code challenge: the SHA-256 of the `codeVerifier` MyPreflight Maps keeps, as base64url without padding',
    example: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
  })
  @IsString()
  @Matches(/^[\w-]{43}$/, {
    message: 'codeChallenge must be a base64url SHA-256',
  })
  codeChallenge!: string;
}

export class RedeemMapsAuthorizationRequest {
  @ApiProperty({
    description: 'The `code` the app sent the browser back with',
    example: 'q0Hn8v1o3qGqWm7dJ9mP0xXcQe2yS5bWkT1uVfZrL4A',
  })
  @IsNotEmpty()
  @IsString()
  code!: string;

  @ApiProperty({
    description: 'PKCE code verifier the sign-in was started with',
    example: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
  })
  @IsNotEmpty()
  @IsString()
  codeVerifier!: string;
}
