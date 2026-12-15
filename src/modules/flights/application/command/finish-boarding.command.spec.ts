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

import { Loadsheet, LoadsheetKind } from '../../model/loadsheet.model';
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

describe('FinishBoardingHandler issuing the final loadsheet', () => {
  const preliminary = {
    id: 'a4f1b0d2-6f3e-4c55-9d0a-3d6f1e2b7c10',
    kind: LoadsheetKind.Preliminary,
    revision: 3,
    issuedById: 'operations-1',
    issuedAt: new Date('2026-12-14T10:00:00Z'),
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
  let loadsheetsRepository: { issueFinal: jest.Mock };

  function handlerSeating(capacity: CabinCapacity | null) {
    const queryBus = {
      execute: jest.fn((query: unknown) => {
        if (query instanceof GetFlightQuery) {
          return Promise.resolve({ airports: [] });
        }

        if (query instanceof GetCurrentLoadsheetQuery) {
          return Promise.resolve(preliminary);
        }

        if (query instanceof GetFlightSeatCapacityQuery) {
          return Promise.resolve(capacity);
        }

        if (query instanceof GetSeatingSplitQuery) {
          return Promise.resolve({ business: 30, economy: 156 });
        }

        return Promise.resolve(null);
      }),
    };
    commandBus = { execute: jest.fn() };
    loadsheetsRepository = { issueFinal: jest.fn() };

    return new FinishBoardingHandler(
      queryBus as never,
      commandBus as never,
      {
        load: jest
          .fn()
          .mockResolvedValue(flightIn(FlightStatus.BoardingStarted)),
        save: jest.fn(),
      } as never,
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

  it('accepts the preliminary loadsheet as it stands, issued by whoever issued it', async () => {
    const handler = handlerSeating({
      totalSeats: 220,
      cabinSizes: { business: 36, economy: 184 },
    });

    await handler.execute(
      new FinishBoardingCommand(FLIGHT_ID, 'pilot-1', null),
    );

    expect(loadsheetsRepository.issueFinal).toHaveBeenCalledWith(
      FLIGHT_ID,
      expect.objectContaining({
        passengers: 200,
        passengersByCabin: { business: 30, economy: 170 },
        payload: 25,
        zeroFuelWeight: 120,
      }),
      'operations-1',
    );
  });

  it('seats no more passengers than the manifest has seats and keeps every weight', async () => {
    const handler = handlerSeating({
      totalSeats: 186,
      cabinSizes: { business: 30, economy: 156 },
    });

    await handler.execute(
      new FinishBoardingCommand(FLIGHT_ID, 'pilot-1', null),
    );

    expect(reconciledPassengers()).toBe(186);
    expect(loadsheetsRepository.issueFinal).toHaveBeenCalledWith(
      FLIGHT_ID,
      expect.objectContaining({
        passengers: 186,
        passengersByCabin: { business: 30, economy: 156 },
        cargo: 5,
        payload: 25,
        zeroFuelWeight: 120,
      }),
      'operations-1',
    );
  });

  it('issues the loadsheet the pilot states under the pilot', async () => {
    const handler = handlerSeating(null);

    await handler.execute(
      new FinishBoardingCommand(FLIGHT_ID, 'pilot-1', pilotsLoadsheet),
    );

    expect(loadsheetsRepository.issueFinal).toHaveBeenCalledWith(
      FLIGHT_ID,
      expect.objectContaining({ passengers: 150, payload: 20 }),
      'pilot-1',
    );
  });
});
