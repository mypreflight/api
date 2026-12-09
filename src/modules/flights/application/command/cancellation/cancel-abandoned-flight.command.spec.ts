import {
  CancelAbandonedFlightCommand,
  CancelAbandonedFlightHandler,
} from './cancel-abandoned-flight.command';
import { CancelFlightCommand } from './cancel-flight.command';
import { FlightStatus } from '../../../model/flight.model';
import { flightIn } from '../../../model/aggregate/flight.fixture';
import { FlightCancellationReason } from '../../../model/flight-cancellation.model';
import { AbandonedFlightHasMovedOnError } from '../../../model/error/abandoned-flight.error';

const FLIGHT_ID = '6b0f3f0e-5f35-4b8f-9b8e-1f9c3d4a7e21';

describe('CancelAbandonedFlightHandler', () => {
  let flightsRepository: { load: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let handler: CancelAbandonedFlightHandler;

  function loads(status: FlightStatus, isPlannedByOperations: boolean): void {
    flightsRepository.load.mockResolvedValue(
      flightIn(status, { isPlannedByOperations }),
    );
  }

  beforeEach(() => {
    flightsRepository = { load: jest.fn() };
    commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    handler = new CancelAbandonedFlightHandler(
      flightsRepository as never,
      commandBus as never,
    );
  });

  it.each([
    [
      'operations planned and never boarded',
      FlightStatus.CheckedIn,
      true,
      FlightCancellationReason.NotBoardedWithin24Hours,
      true,
    ],
    [
      'the pilot imported and never boarded',
      FlightStatus.CheckedIn,
      false,
      FlightCancellationReason.NotBoardedWithin24Hours,
      false,
    ],
    [
      'operations planned and left in cruise',
      FlightStatus.InCruise,
      true,
      FlightCancellationReason.LeftUnfinished,
      false,
    ],
    [
      'the pilot imported and left boarding',
      FlightStatus.BoardingStarted,
      false,
      FlightCancellationReason.LeftUnfinished,
      false,
    ],
  ] as const)(
    'puts a flight %s back on the schedule only when it was never boarded',
    async (_, status, plannedByOperations, reason, flyAgain) => {
      loads(status, plannedByOperations);

      await handler.execute(
        new CancelAbandonedFlightCommand(FLIGHT_ID, reason),
      );

      expect(commandBus.execute).toHaveBeenCalledWith(
        new CancelFlightCommand(FLIGHT_ID, null, reason, null, flyAgain),
      );
    },
  );

  it.each([
    [
      FlightStatus.BoardingStarted,
      FlightCancellationReason.NotBoardedWithin24Hours,
    ],
    [FlightStatus.CheckedIn, FlightCancellationReason.LeftUnfinished],
    [FlightStatus.OnBlock, FlightCancellationReason.LeftUnfinished],
  ] as const)(
    'leaves a flight that moved on to %s alone',
    async (status, reason) => {
      loads(status, true);

      await expect(
        handler.execute(new CancelAbandonedFlightCommand(FLIGHT_ID, reason)),
      ).rejects.toThrow(AbandonedFlightHasMovedOnError);
      expect(commandBus.execute).not.toHaveBeenCalled();
    },
  );
});
