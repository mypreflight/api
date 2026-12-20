import { BadGatewayError } from '../../../errors/domain-error';

export class AdsbReceiverUnavailableError extends BadGatewayError {
  constructor() {
    super('Live positions are unavailable.');
  }
}
