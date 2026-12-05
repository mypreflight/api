import { SessionClient } from '../../../auth/model/session-client.model';
import { GsxSourceRequiresTransponderError } from '../error/flight.error';
import { isRequestedByGsx } from './ground-service-source.mapper';
import { GroundServiceSource } from '../ground-handling.model';

describe('isRequestedByGsx', () => {
  it('reports GSX when the Transponder names it', () => {
    expect(
      isRequestedByGsx(GroundServiceSource.Gsx, SessionClient.Transponder),
    ).toBe(true);
  });

  it.each([SessionClient.Web, SessionClient.Transponder])(
    'reports no GSX when %p names no source',
    (client) => {
      expect(isRequestedByGsx(undefined, client)).toBe(false);
    },
  );

  it('refuses GSX named by the browser', () => {
    expect(() =>
      isRequestedByGsx(GroundServiceSource.Gsx, SessionClient.Web),
    ).toThrow(GsxSourceRequiresTransponderError);
  });
});
