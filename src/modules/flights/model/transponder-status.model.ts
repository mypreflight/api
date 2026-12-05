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

export type TransponderStatus = {
  flightId: string;
  simulator: SimulatorConnection;
  gsx: GsxConnection;
  receivedAt: Date;
};
