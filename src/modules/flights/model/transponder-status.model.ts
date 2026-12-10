export enum SimulatorConnection {
  Connected = 'connected',
  Disconnected = 'disconnected',
}

export enum GsxConnection {
  Connected = 'connected',
  Searching = 'searching',
  Unsupported = 'unsupported',
  Off = 'off',
}

export const MIN_LOCAL_FEED_PORT = 1024;

export const MAX_LOCAL_FEED_PORT = 65535;

export type TransponderStatus = {
  flightId: string;
  simulator: SimulatorConnection;
  gsx: GsxConnection;
  localFeedPort: number | null;
  receivedAt: Date;
};
