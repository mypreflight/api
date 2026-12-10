import { createCache } from 'cache-manager';
import { TransponderStatusRepository } from './transponder-status.repository';
import {
  GsxConnection,
  SimulatorConnection,
} from '../../model/transponder-status.model';

const FLIGHT_ID = 'b3899775-278e-4496-add1-21385a13d93e';

describe('TransponderStatusRepository', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2026-12-05T12:00:00.000Z') });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('finds nothing for a flight whose Transponder never reported', async () => {
    const repository = new TransponderStatusRepository(createCache());

    await expect(repository.find(FLIGHT_ID)).resolves.toBeNull();
  });

  it('keeps the latest status for 45 seconds', async () => {
    const repository = new TransponderStatusRepository(createCache());
    const status = {
      flightId: FLIGHT_ID,
      simulator: SimulatorConnection.Connected,
      gsx: GsxConnection.Searching,
      localFeedPort: 47744,
      receivedAt: new Date(),
    };

    await repository.save(status);
    jest.advanceTimersByTime(44_999);

    await expect(repository.find(FLIGHT_ID)).resolves.toEqual(status);

    jest.advanceTimersByTime(2);

    await expect(repository.find(FLIGHT_ID)).resolves.toBeNull();
  });

  it('replaces the status with the next report', async () => {
    const repository = new TransponderStatusRepository(createCache());

    await repository.save({
      flightId: FLIGHT_ID,
      simulator: SimulatorConnection.Connected,
      gsx: GsxConnection.Searching,
      localFeedPort: 47744,
      receivedAt: new Date(),
    });
    jest.advanceTimersByTime(30_000);
    await repository.save({
      flightId: FLIGHT_ID,
      simulator: SimulatorConnection.Disconnected,
      gsx: GsxConnection.Connected,
      localFeedPort: null,
      receivedAt: new Date(),
    });
    jest.advanceTimersByTime(30_000);

    await expect(repository.find(FLIGHT_ID)).resolves.toEqual({
      flightId: FLIGHT_ID,
      simulator: SimulatorConnection.Disconnected,
      gsx: GsxConnection.Connected,
      localFeedPort: null,
      receivedAt: new Date('2026-12-05T12:00:30.000Z'),
    });
  });
});
