import { INestApplication } from '@nestjs/common';
import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

const isProduction = process.env.NODE_ENV === 'production';
const appOrigin = isProduction
  ? 'https://app.mypreflight.io'
  : 'http://localhost:5173';
export const mapsOrigin = isProduction
  ? 'https://maps.mypreflight.io'
  : 'http://localhost:5180';

export function configureCors(app: INestApplication): void {
  app.enableCors({
    origin: [appOrigin, mapsOrigin],
    credentials: true, // allow cookies / Authorization headers
    methods: 'GET,POST,PUT,DELETE,PATCH,OPTIONS',
    allowedHeaders: 'Content-Type, Authorization',
    exposedHeaders: 'X-Total-Count',
    maxAge: 7200,
  });
}

export function getWebsocketCorsOptions(): CorsOptions {
  return { origin: appOrigin, credentials: true };
}
