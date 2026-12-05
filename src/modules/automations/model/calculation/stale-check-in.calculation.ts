import { STALE_CHECK_IN_AFTER_HOURS } from '../stale-check-in.model';
import { HOUR_MS } from '../../../../core/utils/date';

export function staleCheckInCutoff(now: Date): Date {
  return new Date(now.getTime() - STALE_CHECK_IN_AFTER_HOURS * HOUR_MS);
}
