import {
  FinishBoardingCommand,
  FinishBoardingHandler,
} from './finish-boarding.command';
import { FlightStatus } from '../../model/flight.model';
import { flightIn } from '../../model/aggregate/flight.fixture';
import {
  InvalidStatusToFinishBoardingError,
  NoPreliminaryLoadsheetToAcceptError,
} from '../../model/error/flight.error';

const FLIGHT_ID = '05986dd3-ff01-4112-ad35-ecd85db05c77';

describe('FinishBoardingHandler without a stated loadsheet', () => {
  let queryBus: { execute: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let flightsRepository: { load: jest.Mock; save: jest.Mock };
  let loadsheetsRepository: { issueFinal: jest.Mock };
  let handler: FinishBoardingHandler;

  function handlerFor(status: FlightStatus) {
    queryBus = { execute: jest.fn().mockResolvedValue(null) };
    commandBus = { execute: jest.fn() };
    flightsRepository = {
      load: jest.fn().mockResolvedValue(flightIn(status)),
      save: jest.fn(),
    };
    loadsheetsRepository = { issueFinal: jest.fn() };

    return new FinishBoardingHandler(
      queryBus as never,
      commandBus as never,
      flightsRepository as never,
      loadsheetsRepository as never,
      { emitRecorded: jest.fn() } as never,
    );
  }

  it('refuses when there is no preliminary loadsheet to accept', async () => {
    handler = handlerFor(FlightStatus.BoardingStarted);

    await expect(
      handler.execute(new FinishBoardingCommand(FLIGHT_ID, 'actor-1', null)),
    ).rejects.toThrow(NoPreliminaryLoadsheetToAcceptError);

    expect(commandBus.execute).not.toHaveBeenCalled();
    expect(loadsheetsRepository.issueFinal).not.toHaveBeenCalled();
    expect(flightsRepository.save).not.toHaveBeenCalled();
  });

  it('refuses on the status before looking for a loadsheet', async () => {
    handler = handlerFor(FlightStatus.CheckedIn);

    await expect(
      handler.execute(new FinishBoardingCommand(FLIGHT_ID, 'actor-1', null)),
    ).rejects.toThrow(InvalidStatusToFinishBoardingError);

    expect(queryBus.execute).not.toHaveBeenCalled();
  });
});
