import {
  CreateFlightFromSimbriefCommand,
  CreateFlightFromSimbriefHandler,
} from './create-flight-from-simbrief.command';
import { ImportedAirport } from '../../../airports/model/airport.model';
import {
  FlightEventScope,
  PlanAirportsWereCreatedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import {
  PilotHasFlightInProgressError,
  SimbriefPlanAboveSeatCapacityNotAcceptedError,
  SimbriefPlanAboveSeatCapacityRefusedError,
} from '../../model/error/flight.error';
import { GetUserSimbriefIdQuery } from '../../../users/application/query/get-user-simbrief-id.query';
import { GetUserSimbriefSettingsQuery } from '../../../users/application/query/get-user-simbrief-settings.query';
import { GetOperatorByIcaoCodeQuery } from '../../../operators/application/query/get-operator-by-icao-code.query';
import { GetSeatCapacityQuery } from '../../../manifest/application/query/get-seat-capacity.query';
import { ImportAircraftByRegistrationCommand } from '../../../aircraft/application/command/import-aircraft-by-registration.command';

function buildHandler(): CreateFlightFromSimbriefHandler {
  return new CreateFlightFromSimbriefHandler(
    undefined as never,
    undefined as never,
    undefined as never,
    undefined as never,
    undefined as never,
    undefined as never,
    undefined as never,
    undefined as never,
  );
}

describe('CreateFlightFromSimbriefHandler pilot import', () => {
  const getOperationalFlightPlan = jest.fn();

  function buildPilotHandler(
    currentFlightId: string | null,
  ): CreateFlightFromSimbriefHandler {
    const queryBus = {
      execute: jest.fn((query: unknown) =>
        Promise.resolve(
          query instanceof GetUserSimbriefIdQuery
            ? '123456'
            : { currentFlightId },
        ),
      ),
    };

    return new CreateFlightFromSimbriefHandler(
      queryBus as never,
      undefined as never,
      { getOperationalFlightPlan } as never,
      undefined as never,
      undefined as never,
      undefined as never,
      undefined as never,
      undefined as never,
    );
  }

  beforeEach(() => {
    getOperationalFlightPlan.mockReset();
  });

  it('refuses a pilot with a flight in progress before fetching the plan', async () => {
    const handler = buildPilotHandler('23952e79-6b38-49ed-a1db-bd4d9b3cedab');

    await expect(
      handler.execute(
        new CreateFlightFromSimbriefCommand('flight-id', 'pilot-id', true),
      ),
    ).rejects.toBeInstanceOf(PilotHasFlightInProgressError);
    expect(getOperationalFlightPlan).not.toHaveBeenCalled();
  });
});

describe('CreateFlightFromSimbriefHandler plan with more passengers than seats', () => {
  const ofp = {
    general: { icao_airline: 'DLH', flight_number: '400' },
    aircraft: { reg: 'D-AIRC', icaocode: 'A320' },
    origin: { icao_code: 'EDDF' },
    destination: { icao_code: 'EPWA' },
    weights: { pax_count: '200' },
  } as OperationalFlightPlan;

  const executedCommands: unknown[] = [];

  function buildImportHandler(
    refusePlansAboveSeatCapacity: boolean,
  ): CreateFlightFromSimbriefHandler {
    const queryBus = {
      execute: jest.fn((query: unknown) => {
        if (query instanceof GetUserSimbriefIdQuery) {
          return Promise.resolve('123456');
        }

        if (query instanceof GetOperatorByIcaoCodeQuery) {
          return Promise.resolve({ id: 'operator-id', icaoCode: 'DLH' });
        }

        if (query instanceof GetSeatCapacityQuery) {
          return Promise.resolve({ totalSeats: 180, cabinSizes: {} });
        }

        if (query instanceof GetUserSimbriefSettingsQuery) {
          return Promise.resolve({ refusePlansAboveSeatCapacity });
        }

        return Promise.resolve({ currentFlightId: null });
      }),
    };
    const commandBus = {
      execute: jest.fn((command: unknown) => {
        executedCommands.push(command);

        return Promise.resolve(
          command instanceof ImportAircraftByRegistrationCommand
            ? 'aircraft-id'
            : { airportId: 'airport-id', created: false },
        );
      }),
    };

    return new CreateFlightFromSimbriefHandler(
      queryBus as never,
      commandBus as never,
      { getOperationalFlightPlan: () => Promise.resolve(ofp) } as never,
      undefined as never,
      undefined as never,
      undefined as never,
      undefined as never,
      undefined as never,
    );
  }

  beforeEach(() => {
    executedCommands.length = 0;
  });

  it('asks Operations to accept the plan before importing anything but the aircraft', async () => {
    await expect(
      buildImportHandler(false).execute(
        new CreateFlightFromSimbriefCommand('flight-id', 'ops-id', false),
      ),
    ).rejects.toBeInstanceOf(SimbriefPlanAboveSeatCapacityNotAcceptedError);
    expect(executedCommands).toHaveLength(1);
    expect(executedCommands[0]).toBeInstanceOf(
      ImportAircraftByRegistrationCommand,
    );
  });

  it('refuses the plan for a pilot who refuses such plans, even when accepted', async () => {
    await expect(
      buildImportHandler(true).execute(
        new CreateFlightFromSimbriefCommand(
          'flight-id',
          'pilot-id',
          true,
          true,
        ),
      ),
    ).rejects.toBeInstanceOf(SimbriefPlanAboveSeatCapacityRefusedError);
    expect(executedCommands).toHaveLength(1);
  });

  it('leaves the setting of Operations out of it', async () => {
    await expect(
      buildImportHandler(true).execute(
        new CreateFlightFromSimbriefCommand('flight-id', 'ops-id', false),
      ),
    ).rejects.toBeInstanceOf(SimbriefPlanAboveSeatCapacityNotAcceptedError);
  });
});

describe('CreateFlightFromSimbriefHandler created airports', () => {
  const DEPARTURE_ID = '64525bd8-d43e-4caa-9d1d-364ba55892b5';
  const DESTINATION_ID = 'cf1d31f6-af6e-43c3-8844-9a0c9ff13948';
  const ALTERNATE_ID = '23319780-1c4f-4913-9eaf-da7d7317feaf';

  const ofp = {
    origin: { icao_code: 'EDDW', plan_rwy: '09' },
    destination: { icao_code: 'EGLL', plan_rwy: '27L' },
  } as OperationalFlightPlan;

  let handler: CreateFlightFromSimbriefHandler;

  function announce(
    airports: ImportedAirport[],
  ): PlanAirportsWereCreatedEvent | null {
    return (
      handler as unknown as {
        createdAirportsEvent: (
          flightId: string,
          scope: FlightEventScope,
          actorId: string,
          ofp: OperationalFlightPlan,
          airports: ImportedAirport[],
        ) => PlanAirportsWereCreatedEvent | null;
      }
    ).createdAirportsEvent(
      'flight-id',
      FlightEventScope.User,
      'pilot-id',
      ofp,
      airports,
    );
  }

  beforeEach(() => {
    handler = buildHandler();
  });

  it('announces nothing when every airport of the plan was already held', () => {
    expect(
      announce([
        { airportId: DEPARTURE_ID, created: false },
        { airportId: DESTINATION_ID, created: false },
        { airportId: ALTERNATE_ID, created: false },
      ]),
    ).toBeNull();
  });

  it('names the created airports and the plan runways at a created departure and destination', () => {
    expect(
      announce([
        { airportId: DEPARTURE_ID, created: true },
        { airportId: DESTINATION_ID, created: true },
        { airportId: ALTERNATE_ID, created: true },
      ])?.payload,
    ).toEqual({
      flightId: 'flight-id',
      scope: FlightEventScope.User,
      actorId: 'pilot-id',
      airportIds: [DEPARTURE_ID, DESTINATION_ID, ALTERNATE_ID],
      departureRunway: { airportId: DEPARTURE_ID, designator: '09' },
      arrivalRunway: { airportId: DESTINATION_ID, designator: '27L' },
    });
  });

  it('leaves the runway of an airport already held to the import', () => {
    expect(
      announce([
        { airportId: DEPARTURE_ID, created: false },
        { airportId: DESTINATION_ID, created: true },
      ])?.payload,
    ).toMatchObject({
      airportIds: [DESTINATION_ID],
      departureRunway: null,
      arrivalRunway: { airportId: DESTINATION_ID, designator: '27L' },
    });
  });

  it('enriches a created alternate without touching the runways', () => {
    expect(
      announce([
        { airportId: DEPARTURE_ID, created: false },
        { airportId: DESTINATION_ID, created: false },
        { airportId: ALTERNATE_ID, created: true },
      ])?.payload,
    ).toMatchObject({
      airportIds: [ALTERNATE_ID],
      departureRunway: null,
      arrivalRunway: null,
    });
  });

  it('names an airport the plan uses twice once', () => {
    expect(
      announce([
        { airportId: DEPARTURE_ID, created: true },
        { airportId: DESTINATION_ID, created: false },
        { airportId: DEPARTURE_ID, created: true },
      ])?.payload.airportIds,
    ).toEqual([DEPARTURE_ID]);
  });
});
