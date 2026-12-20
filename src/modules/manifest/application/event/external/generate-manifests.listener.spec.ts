import { GenerateManifestsListener } from './generate-manifests.listener';
import { GetFlightQuery } from '../../../../flights/application/query/get-flight.query';
import { ListFlightLoadsheetsQuery } from '../../../../flights/application/query/list-flight-loadsheets.query';
import { GetFlightManifestContextQuery } from '../../../../flights/application/query/get-flight-manifest-context.query';
import { PreliminaryLoadsheetWasUpdatedEvent } from '../../../../../core/domain/events/dto/flight.events';
import { FlightEventScope } from '../../../../flights/model/event.model';
import {
  AirportType,
  Continent,
} from '../../../../airports/model/airport.model';
import { GenerateFlightManifestCommand } from '../../command/generate-flight-manifest.command';
import { GenerateFlightCargoManifestCommand } from '../../command/generate-flight-cargo-manifest.command';
import { IssueNotocCommand } from '../../command/issue-notoc.command';
import { NotocStageName } from '../../../model/notoc.model';
import { GetSeatingSplitQuery } from '../../query/get-seating-split.query';
import { FlightsWithNotocQuery } from '../../query/has-flight-notoc.query';
import { RecordLoadsheetCabinSplitCommand } from '../../../../flights/application/command/record-loadsheet-cabin-split.command';
import {
  AerolopaUnavailableError,
  SeatMapNotFoundError,
  SeatMapUnreadableError,
} from '../../../../../core/provider/aerolopa/error/aerolopa.error';
import { SeatCapacityExceededError } from '../../../model/error/manifest.error';

const FLIGHT_ID = '8c3a1d61-9e45-4fc8-8b7a-2d5f6a8c9e3b';
const AIRCRAFT_ID = '2f0b0b3c-6b5e-4a35-8f5e-9a2ac0f7f2a1';
const OPERATOR_ID = '1f630d38-ad24-47cc-950b-3783e71bbd10';
const ACTOR_ID = '629be07f-5e65-429a-9d69-d34b99185f50';
const LOADSHEET_ID = 'bd8f2d64-a647-42da-be63-c6589915e6c9';

const LOADSHEET = {
  id: LOADSHEET_ID,
  flightCrew: { pilots: 2, reliefPilots: 0, cabinCrew: 4 },
  passengers: 150,
  passengersByCabin: { business: 20, economy: 130 },
  cargo: 2.5,
  payload: 17.5,
  zeroFuelWeight: 68.4,
  blockFuel: 21.4,
};

type PreliminaryLoadsheet = Omit<typeof LOADSHEET, 'passengersByCabin'> & {
  passengersByCabin: Record<string, number> | null;
};

const AIRPORTS = [
  {
    type: AirportType.Departure,
    iataCode: 'FRA',
    city: { name: 'Frankfurt' },
    country: { code: 'DE' },
    continent: Continent.Europe,
  },
  {
    type: AirportType.Destination,
    iataCode: 'LHR',
    city: { name: 'London' },
    country: { code: 'GB' },
    continent: Continent.Europe,
  },
];

function loadsheetWasUpdated(): PreliminaryLoadsheetWasUpdatedEvent {
  return new PreliminaryLoadsheetWasUpdatedEvent({
    flightId: FLIGHT_ID,
    scope: FlightEventScope.Operations,
    actorId: ACTOR_ID,
  });
}

describe('GenerateManifestsListener', () => {
  let queryBus: { execute: jest.Mock };
  let commandBus: { execute: jest.Mock };
  let listener: GenerateManifestsListener;
  let preliminary: PreliminaryLoadsheet | null;
  let previous: PreliminaryLoadsheet | null;
  let manifestRevision: number;
  let airports: typeof AIRPORTS;
  let seatingSplit: Record<string, number> | null;
  let hasNotoc: boolean;

  beforeEach(() => {
    preliminary = LOADSHEET;
    previous = null;
    manifestRevision = 1;
    airports = AIRPORTS;
    seatingSplit = { business: 24, economy: 126 };
    hasNotoc = true;

    commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    queryBus = {
      execute: jest.fn().mockImplementation((query: unknown) => {
        if (query instanceof ListFlightLoadsheetsQuery) {
          return Promise.resolve(
            [previous, preliminary].filter((loadsheet) => loadsheet !== null),
          );
        }

        if (query instanceof GetFlightManifestContextQuery) {
          return Promise.resolve({ manifestRevision });
        }

        if (query instanceof FlightsWithNotocQuery) {
          return Promise.resolve(new Set(hasNotoc ? query.flightIds : []));
        }

        if (query instanceof GetSeatingSplitQuery) {
          return Promise.resolve(seatingSplit);
        }

        if (query instanceof GetFlightQuery) {
          return Promise.resolve({
            id: FLIGHT_ID,
            flightNumber: 'LH900',
            aircraft: {
              id: AIRCRAFT_ID,
              registration: 'D-AIZA',
              airframe: { type: 'A320' },
            },
            operator: {
              id: OPERATOR_ID,
              iataCode: 'LH',
              fullName: 'Deutsche Lufthansa AG',
            },
            airports,
            timesheet: {
              scheduled: {
                offBlockTime: '2025-01-01T12:00:00.000Z',
                onBlockTime: '2025-01-01T13:30:00.000Z',
              },
            },
          });
        }

        return Promise.reject(new Error('unexpected query'));
      }),
    };

    listener = new GenerateManifestsListener(
      queryBus as never,
      commandBus as never,
    );
  });

  it('seats the passengers the preliminary loadsheet reports', async () => {
    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const command = commandBus.execute.mock
      .calls[0][0] as GenerateFlightManifestCommand;

    expect(command).toBeInstanceOf(GenerateFlightManifestCommand);
    expect(command.flightId).toBe(FLIGHT_ID);
    expect(command.aircraftId).toBe(AIRCRAFT_ID);
    expect(command.operatorId).toBe(OPERATOR_ID);
    expect(command.passengers).toBe(150);
    expect(command.passengersByCabin).toEqual({ business: 20, economy: 130 });
  });

  it('records the split the passengers were seated to when the loadsheet states none', async () => {
    preliminary = { ...LOADSHEET, passengersByCabin: null };

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const command = commandBus.execute.mock
      .calls[1][0] as RecordLoadsheetCabinSplitCommand;

    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetSeatingSplitQuery(FLIGHT_ID, 150),
    );
    expect(commandBus.execute.mock.calls[0][0]).toBeInstanceOf(
      GenerateFlightManifestCommand,
    );
    expect(command).toBeInstanceOf(RecordLoadsheetCabinSplitCommand);
    expect(command.loadsheetId).toBe(LOADSHEET_ID);
    expect(command.passengersByCabin).toEqual({ business: 24, economy: 126 });
  });

  it('keeps the split the loadsheet states', async () => {
    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const queries = queryBus.execute.mock.calls.map(([query]) => query);
    const commands = commandBus.execute.mock.calls.map(([command]) => command);

    expect(queries).not.toContainEqual(expect.any(GetSeatingSplitQuery));
    expect(commands).not.toContainEqual(
      expect.any(RecordLoadsheetCabinSplitCommand),
    );
  });

  it('records no split when the flight has no cabin layout', async () => {
    preliminary = { ...LOADSHEET, passengersByCabin: null };
    seatingSplit = null;

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const commands = commandBus.execute.mock.calls.map(([command]) => command);

    expect(commands).not.toContainEqual(
      expect.any(RecordLoadsheetCabinSplitCommand),
    );
    expect(commands).toHaveLength(3);
  });

  it('builds the cargo load between the flight airports', async () => {
    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const command = commandBus.execute.mock
      .calls[1][0] as GenerateFlightCargoManifestCommand;

    expect(command).toBeInstanceOf(GenerateFlightCargoManifestCommand);
    expect(command.operatorIata).toBe('LH');
    expect(command.cargoTons).toBe(2.5);
    expect(command.payloadTons).toBe(17.5);
    expect(command.departure.iataCode).toBe('FRA');
    expect(command.arrival.iataCode).toBe('LHR');
    expect(command.flightHours).toBe(1.5);
  });

  it('issues the preliminary notification to captain', async () => {
    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const command = commandBus.execute.mock.calls[2][0] as IssueNotocCommand;

    expect(command).toBeInstanceOf(IssueNotocCommand);
    expect(command.stage).toBe(NotocStageName.Preliminary);
    expect(command.unloadingAirport).toBe('LHR');
    expect(command.header).toMatchObject({
      flightNumber: 'LH900',
      operatorName: 'Deutsche Lufthansa AG',
      departure: { iataCode: 'FRA', city: 'Frankfurt', country: 'DE' },
      aircraftRegistration: 'D-AIZA',
      aircraftType: 'A320',
    });
  });

  it('keeps the passenger list when a new revision carries the same passengers', async () => {
    previous = { ...LOADSHEET, id: 'previous', cargo: 1.5, payload: 16.5 };

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const commands = commandBus.execute.mock.calls.map(([command]) => command);

    expect(commands).not.toContainEqual(
      expect.any(GenerateFlightManifestCommand),
    );
    expect(commands[0]).toBeInstanceOf(GenerateFlightCargoManifestCommand);
    expect(commands[1]).toBeInstanceOf(IssueNotocCommand);
  });

  it('draws nothing again when a new revision changes only the fuel', async () => {
    previous = { ...LOADSHEET, id: 'previous', blockFuel: 19.8 };

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    expect(commandBus.execute).not.toHaveBeenCalled();
  });

  it('still records the seated split on a revision that keeps the passenger list', async () => {
    previous = { ...LOADSHEET, id: 'previous', blockFuel: 19.8 };
    preliminary = { ...LOADSHEET, passengersByCabin: null };

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const commands = commandBus.execute.mock.calls.map(([command]) => command);

    expect(commands).toEqual([expect.any(RecordLoadsheetCabinSplitCommand)]);
  });

  it('draws the passenger list when the flight has none yet, whatever changed', async () => {
    previous = { ...LOADSHEET, id: 'previous', blockFuel: 19.8 };
    manifestRevision = 0;

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    expect(commandBus.execute.mock.calls[0][0]).toBeInstanceOf(
      GenerateFlightManifestCommand,
    );
    expect(commandBus.execute).toHaveBeenCalledTimes(1);
  });

  it('draws the cargo manifest and the NOTOC when the flight has none yet, whatever changed', async () => {
    previous = { ...LOADSHEET, id: 'previous', blockFuel: 19.8 };
    hasNotoc = false;

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    const commands = commandBus.execute.mock.calls.map(([command]) => command);

    expect(commands).toEqual([
      expect.any(GenerateFlightCargoManifestCommand),
      expect.any(IssueNotocCommand),
    ]);
  });

  it('generates nothing when the flight has no preliminary loadsheet', async () => {
    preliminary = null;

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    expect(commandBus.execute).not.toHaveBeenCalled();
  });

  it('stops after the seating when the flight has no airports', async () => {
    airports = [];

    await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

    expect(commandBus.execute).toHaveBeenCalledTimes(1);
  });

  it.each([
    new AerolopaUnavailableError(),
    new SeatMapNotFoundError('aa-77w-2'),
    new SeatMapUnreadableError('aa-77w-2'),
  ])(
    'leaves the flight without a passenger list but builds its load when the seat map cannot be fetched (%p)',
    async (error) => {
      commandBus.execute.mockImplementation((command: unknown) =>
        command instanceof GenerateFlightManifestCommand
          ? Promise.reject(error)
          : Promise.resolve(undefined),
      );

      await listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated());

      const commands = commandBus.execute.mock.calls.map(
        ([command]) => command,
      );

      expect(commands).toEqual([
        expect.any(GenerateFlightManifestCommand),
        expect.any(GenerateFlightCargoManifestCommand),
        expect.any(IssueNotocCommand),
      ]);
    },
  );

  it('fails when the passengers cannot be seated for any other reason', async () => {
    const error = new SeatCapacityExceededError(150, 120);
    commandBus.execute.mockImplementation((command: unknown) =>
      command instanceof GenerateFlightManifestCommand
        ? Promise.reject(error)
        : Promise.resolve(undefined),
    );

    await expect(
      listener.onPreliminaryLoadsheetWasUpdated(loadsheetWasUpdated()),
    ).rejects.toBe(error);
    expect(commandBus.execute).toHaveBeenCalledTimes(1);
  });
});
