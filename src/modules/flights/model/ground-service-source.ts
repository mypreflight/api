import { GroundServiceSource } from '../../../core/domain/events/dto/flight.events';
import { SessionClient } from '../../auth/model/session-client';
import {
  assertCanAutomateWithGsx,
  assertCanClaimGsxFrom,
} from './policy/ground-handling.policy';

export { GroundServiceSource };

export function isRequestedByGsx(
  source: GroundServiceSource | undefined,
  client: SessionClient,
): boolean {
  if (source !== GroundServiceSource.Gsx) {
    return false;
  }

  assertCanClaimGsxFrom(client);

  return true;
}

export function resolveGroundServiceSource(
  requestedByGsx: boolean,
  automationArmed: boolean,
): GroundServiceSource {
  if (requestedByGsx) {
    assertCanAutomateWithGsx(automationArmed);

    return GroundServiceSource.Gsx;
  }

  return automationArmed
    ? GroundServiceSource.Override
    : GroundServiceSource.Manual;
}
