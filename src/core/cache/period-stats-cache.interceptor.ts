import { ExecutionContext, Injectable } from '@nestjs/common';
import { UserAwareCacheInterceptor } from './user-aware-cache.interceptor';
import { toIsoDate } from '../utils/date';

@Injectable()
export class PeriodStatsCacheInterceptor extends UserAwareCacheInterceptor {
  trackBy(context: ExecutionContext): string | undefined {
    const baseKey = super.trackBy(context);
    if (!baseKey) return undefined;

    const utcDay = toIsoDate(new Date());
    return `${baseKey}:${utcDay}`;
  }
}
