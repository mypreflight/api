import { ApiProperty } from '@nestjs/swagger';

export const MAPS_AUTHORIZATION_LIFETIME_SECONDS = 60;

export const MAPS_SIGN_IN_CALLBACK_PATH = '/auth/callback';

export type MapsAuthorizationRecord = {
  id: string;
  codeChallenge: string;
  userId: string;
};

export class MapsAuthorizationStart {
  @ApiProperty({
    description:
      'Single-use code MyPreflight Maps exchanges at `POST /api/v1/auth/maps/token`',
    example: 'q0Hn8v1o3qGqWm7dJ9mP0xXcQe2yS5bWkT1uVfZrL4A',
  })
  code!: string;

  @ApiProperty({
    description:
      'The only address the code may be sent to, with `code` and `state` added to it',
    example: 'https://maps.mypreflight.io/auth/callback',
  })
  redirectUri!: string;

  @ApiProperty({
    description: 'Seconds until the code expires',
    example: MAPS_AUTHORIZATION_LIFETIME_SECONDS,
  })
  expiresIn!: number;
}
