import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AbandonedFlightsService } from './abandoned-flights.service';
import { ScheduledJobs } from '../../../../core/scheduling/scheduled-jobs.service';
import { ListAbandonedFlightsQuery } from '../../../flights/application/query/list-abandoned-flights.query';
import { CancelAbandonedFlightCommand } from '../../../flights/application/command/cancellation/cancel-abandoned-flight.command';
import { CloseAbandonedFlightCommand } from '../../../flights/application/command/close-abandoned-flight.command';
import { CloseFlightNotOnBlockCommand } from '../../../flights/application/command/close-flight-not-on-block.command';
import { FlightCancellationReason } from '../../../flights/model/flight-cancellation.model';
import { AbandonedFlights } from '../../../flights/model/abandoned-flight.model';
import { abandonedFlightCutoff } from '../../model/calculation/abandoned-flight.calculation';

const NOW = new Date('2026-11-18T12:00:00.000Z');

function serviceFor(flights: AbandonedFlights, failing: string[] = []) {
  const queryBus = { execute: jest.fn().mockResolvedValue(flights) };
  const commandBus = {
    execute: jest.fn(
      (
        command:
          | CancelAbandonedFlightCommand
          | CloseFlightNotOnBlockCommand
          | CloseAbandonedFlightCommand,
      ) =>
        failing.includes(command.flightId)
          ? Promise.reject(new Error('moved on'))
          : Promise.resolve(),
    ),
  };
  const service = new AbandonedFlightsService(
    queryBus as unknown as QueryBus,
    commandBus as unknown as CommandBus,
    {} as ScheduledJobs,
  );

  return { service, queryBus, commandBus };
}

describe('abandonedFlightCutoff', () => {
  it('is 24 hours before now', () => {
    expect(abandonedFlightCutoff(NOW)).toEqual(
      new Date('2026-11-17T12:00:00.000Z'),
    );
  });
});

describe('AbandonedFlightsService', () => {
  it('cancels flights not boarded or left unfinished, and closes flights left taxiing in or on block', async () => {
    const { service, queryBus, commandBus } = serviceFor({
      notBoarded: ['a'],
      unfinished: ['b'],
      notOnBlock: ['d'],
      unclosed: ['c'],
    });

    await service.settle(NOW);

    expect(queryBus.execute).toHaveBeenCalledWith(
      new ListAbandonedFlightsQuery(new Date('2026-11-17T12:00:00.000Z')),
    );
    expect(commandBus.execute.mock.calls).toEqual([
      [
        new CancelAbandonedFlightCommand(
          'a',
          FlightCancellationReason.NotBoardedWithin24Hours,
        ),
      ],
      [
        new CancelAbandonedFlightCommand(
          'b',
          FlightCancellationReason.LeftUnfinished,
        ),
      ],
      [new CloseFlightNotOnBlockCommand('d')],
      [new CloseAbandonedFlightCommand('c')],
    ]);
  });

  it('carries on past a flight that could not be settled', async () => {
    const { service, commandBus } = serviceFor(
      {
        notBoarded: ['a', 'b'],
        unfinished: [],
        notOnBlock: [],
        unclosed: ['c'],
      },
      ['a'],
    );

    await expect(service.settle(NOW)).resolves.toBeUndefined();
    expect(commandBus.execute).toHaveBeenCalledTimes(3);
  });
});
