export const MINUTE_MS = 60 * 1000;

export const HOUR_MS = 60 * MINUTE_MS;

export function toIsoStringOrNull(date: Date | null): string | null {
  return date === null ? null : date.toISOString();
}

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatUtcTime(date: Date): string {
  return new Date(date).toISOString().slice(11, 16);
}

export function elapsedMinutes(from: Date, to: Date): number {
  return (new Date(to).getTime() - new Date(from).getTime()) / MINUTE_MS;
}

export function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}
