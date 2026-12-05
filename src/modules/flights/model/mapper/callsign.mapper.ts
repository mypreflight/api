export function trimCallsign(callsign: string): string {
  return callsign.replace(/\s+/g, '').toUpperCase();
}
