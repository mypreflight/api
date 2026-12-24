import { BadGatewayError } from '../../../errors/domain-error';

export class OceanicTracksUnavailableError extends BadGatewayError {
  constructor() {
    super('Oceanic tracks are unavailable.');
  }
}

export class FaaNotamsUnavailableError extends BadGatewayError {
  constructor() {
    super('The FAA NOTAM service is unavailable.');
  }
}
