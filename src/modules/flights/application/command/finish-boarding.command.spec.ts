import {
  FinishBoardingCommand,
  FinishBoardingHandler,
} from './finish-boarding.command';
import { FlightStatus } from '../../model/flight.model';
import { flightIn } from '../../model/aggregate/flight.fixture';
import {
  InvalidStatusToFinishBoardingError,
  LoadsheetAboveCabinSeatsError,
  LoadsheetAboveSeatsError,
  NoPreliminaryLoadsheetToAcceptError,
} from '../../model/error/flight.error';

import { FlightLoadsheet, Loadsheet } from '../../model/loadsheet.model';
import { CabinCapacity } from '../../../cabin-layouts/model/cabin-capacity.model';
import { GetFlightQuery } from '../query/get-flight.query';
import { GetCurrentLoadsheetQuery } from '../query/get-current-loadsheet.query';
import { GetFlightSeatCapacityQuery } from '../../../manifest/application/query/get-flight-seat-capacity.query';
import { GetSeatingSplitQuery } from '../../../manifest/application/query/get-seating-split.query';
import { ReconcileFlightManifestCommand } from '../../../manifest/application/command/reconcile-flight-manifest.command';

const FLIGHT_ID = '05986dd3-ff01-4112-ad35-ecd85db05c77';

describe('FinishBoardingHandler without a stated loadsheet', () => {
  let queryBus: { execute: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let flightsRepository: { load: jest.Mock; save: jest.Mock };
  let loadsheetsRepository: { issueFinal: jest.Mock; markFinal: jest.Mock };
  let handler: FinishBoardingHandler;

  function handlerFor(status: FlightStatus) {
    queryBus = { execute: jest.fn().mockResolvedValue(null) };
    commandBus = { execute: jest.fn() };
    flightsRepository = {
      load: jest.fn().mockResolvedValue(flightIn(status)),
      save: jest.fn(),
    };
    loadsheetsRepository = { issueFinal: jest.fn(), markFinal: jest.fn() };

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
    expect(loadsheetsRepository.markFinal).not.toHaveBeenCalled();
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

describe('FinishBoardingHandler settling the final loadsheet', () => {
  const current: FlightLoadsheet = {
    id: 'a4f1b0d2-6f3e-4c55-9d0a-3d6f1e2b7c10',
    revision: 3,
    isFinal: false,
    issuedById: 'operations-1',
    issuedAt: new Date('2026-12-14T10:00:00Z'),
    finalisedAt: null,
    flightPlanRelease: null,
    flightCrew: { pilots: 2, reliefPilots: 0, cabinCrew: 6 },
    passengers: 200,
    passengersByCabin: { business: 30, economy: 170 },
    passengerMass: 86,
    cargo: 5,
    payload: 25,
    zeroFuelWeight: 120,
    blockFuel: 10,
    fuel: null,
  };
  const pilotsLoadsheet: Loadsheet = {
    flightCrew: { pilots: 2, reliefPilots: 0, cabinCrew: 6 },
    passengers: 150,
    passengersByCabin: { business: 20, economy: 130 },
    cargo: 5,
    payload: 20,
    zeroFuelWeight: 115,
    blockFuel: 10,
    fuel: null,
  };

  let commandBus: { execute: jest.Mock };
  let flightsRepository: { load: jest.Mock; save: jest.Mock };
  let loadsheetsRepository: {
    issueFinal: jest.Mock;
    markFinal: jest.Mock;
    recordCabinSplit: jest.Mock;
  };

  function handlerSeating(
    capacity: CabinCapacity | null,
    loadsheet: FlightLoadsheet = current,
  ) {
    const queryBus = {
      execute: jest.fn((query: unknown) => {
        if (query instanceof GetFlightQuery) {
          return Promise.resolve({ airports: [] });
        }

        if (query instanceof GetCurrentLoadsheetQuery) {
          return Promise.resolve(loadsheet);
        }

        if (query instanceof GetFlightSeatCapacityQuery) {
          return Promise.resolve(capacity);
        }

        if (query instanceof GetSeatingSplitQuery) {
          return Promise.resolve({ business: 30, economy: 170 });
        }

        return Promise.resolve(null);
      }),
    };
    commandBus = { execute: jest.fn() };
    flightsRepository = {
      load: jest.fn().mockResolvedValue(flightIn(FlightStatus.BoardingStarted)),
      save: jest.fn(),
    };
    loadsheetsRepository = {
      issueFinal: jest.fn(),
      markFinal: jest.fn(),
      recordCabinSplit: jest.fn(),
    };

    return new FinishBoardingHandler(
      queryBus as never,
      commandBus as never,
      flightsRepository as never,
      loadsheetsRepository as never,
      { emitRecorded: jest.fn() } as never,
    );
  }

  function reconciledPassengers(): number {
    const reconcile = commandBus.execute.mock.calls
      .map(([command]) => command as unknown)
      .find((command) => command instanceof ReconcileFlightManifestCommand);

    return (reconcile as ReconcileFlightManifestCommand).passengers;
  }

  it('marks the current revision as the final one, with no copy', async () => {
    const handler = handlerSeating({
      totalSeats: 220,
      cabinSizes: { business: 36, economy: 184 },
    });

    await handler.execute(
      new FinishBoardingCommand(FLIGHT_ID, 'pilot-1', null),
    );

    expect(reconciledPassengers()).toBe(200);
    expect(loadsheetsRepository.markFinal).toHaveBeenCalledWith(current.id);
    expect(loadsheetsRepository.issueFinal).not.toHaveBeenCalled();
    expect(flightsRepository.save).toHaveBeenCalled();
  });

  it('records the seating split on an accepted revision that had none', async () => {
    const handler = handlerSeating(null, {
      ...current,
      passengersByCabin: null,
    });

    await handler.execute(
      new FinishBoardingCommand(FLIGHT_ID, 'pilot-1', null),
    );

    expect(loadsheetsRepository.recordCabinSplit).toHaveBeenCalledWith(
      current.id,
      { business: 30, economy: 170 },
    );
    expect(loadsheetsRepository.markFinal).toHaveBeenCalledWith(current.id);
  });

  it('refuses to accept a loadsheet with more passengers than seats', async () => {
    const handler = handlerSeating({
      totalSeats: 186,
      cabinSizes: { business: 30, economy: 156 },
    });

    await expect(
      handler.execute(new FinishBoardingCommand(FLIGHT_ID, 'pilot-1', null)),
    ).rejects.toThrow(LoadsheetAboveSeatsError);

    expect(commandBus.execute).not.toHaveBeenCalled();
    expect(loadsheetsRepository.markFinal).not.toHaveBeenCalled();
    expect(flightsRepository.save).not.toHaveBeenCalled();
  });

  it('refuses to accept a loadsheet with more passengers in a cabin than it seats', async () => {
    const handler = handlerSeating({
      totalSeats: 220,
      cabinSizes: { business: 20, economy: 200 },
    });

    await expect(
      handler.execute(new FinishBoardingCommand(FLIGHT_ID, 'pilot-1', null)),
    ).rejects.toThrow(LoadsheetAboveCabinSeatsError);

    expect(loadsheetsRepository.markFinal).not.toHaveBeenCalled();
  });

  it('issues the loadsheet the pilot states as a new revision under the pilot', async () => {
    const handler = handlerSeating({
      totalSeats: 186,
      cabinSizes: { business: 30, economy: 156 },
    });

    await handler.execute(
      new FinishBoardingCommand(FLIGHT_ID, 'pilot-1', pilotsLoadsheet),
    );

    expect(loadsheetsRepository.issueFinal).toHaveBeenCalledWith(
      FLIGHT_ID,
      expect.objectContaining({ passengers: 150, payload: 20 }),
      'pilot-1',
    );
    expect(loadsheetsRepository.markFinal).not.toHaveBeenCalled();
  });
});
