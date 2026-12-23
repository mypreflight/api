import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Response } from 'express';
import { Observable, tap } from 'rxjs';

const FRESH_SECONDS = 60 * 60;
const SERVED_WHILE_RENEWING_SECONDS = 24 * 60 * 60;

/** Read by Cloudflare alone, which removes it before answering a browser. */
const EDGE_CACHE_HEADER = 'Cloudflare-CDN-Cache-Control';
const KEPT_AT_THE_EDGE = `public, max-age=${FRESH_SECONDS}, stale-while-revalidate=${SERVED_WHILE_RENEWING_SECONDS}`;

/** Lets Cloudflare keep a successful answer, unless the action asked for it to be checked every time. */
@Injectable()
export class EdgeCacheInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      tap(() => {
        if (response.getHeader('Cache-Control') === 'no-cache') return;
        response.setHeader(EDGE_CACHE_HEADER, KEPT_AT_THE_EDGE);
      }),
    );
  }
}
