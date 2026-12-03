export function toIsoStringOrNull(date: Date | null): string | null {
  return date === null ? null : date.toISOString();
}
