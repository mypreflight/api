import { ABANDONED_AFTER_HOURS } from '../abandoned-flight.model';
import { HOUR_MS } from '../../../../core/utils/date';

export function abandonedFlightCutoff(now: Date): Date {
  return new Date(now.getTime() - ABANDONED_AFTER_HOURS * HOUR_MS);
}
