import { SetMetadata } from '@nestjs/common';

export const USES_REFRESH_TOKEN_KEY = 'usesRefreshToken';
export const UsesRefreshToken = () => SetMetadata(USES_REFRESH_TOKEN_KEY, true);
