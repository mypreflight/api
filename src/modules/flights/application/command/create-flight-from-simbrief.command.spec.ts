import {
  AlternateAirportCandidate,
  CreateFlightFromSimbriefCommand,
  CreateFlightFromSimbriefHandler,
} from './create-flight-from-simbrief.command';
import {
  AirportType,
  ImportedAirport,
} from '../../../airports/model/airport.model';
import {
  FlightEventScope,
  PlanAirportsWereCreatedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { FlightServiceType } from '../../model/flight.model';
import {
  Crew,
  OperationalFlightPlan,
  Times,
} from '../../../../core/provider/simbrief/type/simbrief.types';
import { Schedule } from '../../model/timesheet.model';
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
import { CrewMember } from '../../../crew/application/command/assign-crew-to-flight.command';
import { CrewRole } from '../../../crew/model/crew.model';

function ofpWithPaxCount(paxCount?: string): OperationalFlightPlan {
  return { weights: { pax_count: paxCount } } as OperationalFlightPlan;
}

function ofpWithCrew(crew: unknown): OperationalFlightPlan {
  return { crew } as OperationalFlightPlan;
}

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

describe('CreateFlightFromSimbriefHandler service type derivation', () => {
  let handler: CreateFlightFromSimbriefHandler;

  function derive(paxCount?: string): FlightServiceType {
    return (
      handler as unknown as {
        deriveServiceType: (ofp: OperationalFlightPlan) => FlightServiceType;
      }
    ).deriveServiceType(ofpWithPaxCount(paxCount));
  }

  beforeEach(() => {
    handler = buildHandler();
  });

  it('derives a cargo service when the plan reports no passengers', () => {
    expect(derive('0')).toBe(FlightServiceType.Cargo);
  });

  it('derives a passenger service when the plan reports passengers', () => {
    expect(derive('348')).toBe(FlightServiceType.Passenger);
  });

  it('derives a passenger service when the plan omits the passenger count', () => {
    expect(derive(undefined)).toBe(FlightServiceType.Passenger);
  });

  it('derives a passenger service when the reported count is blank', () => {
    expect(derive('   ')).toBe(FlightServiceType.Passenger);
  });

  it('derives a passenger service when the reported count is not a number', () => {
    expect(derive('n/a')).toBe(FlightServiceType.Passenger);
  });
});

describe('CreateFlightFromSimbriefHandler crew collection', () => {
  let handler: CreateFlightFromSimbriefHandler;

  function collect(crew: unknown): CrewMember[] {
    return (
      handler as unknown as {
        collectCrewMembers: (ofp: OperationalFlightPlan) => CrewMember[];
      }
    ).collectCrewMembers(ofpWithCrew(crew));
  }

  function countCabinCrew(crew: unknown): number {
    return (
      handler as unknown as { countCabinCrew: (crew?: Crew) => number }
    ).countCabinCrew(crew as Crew);
  }

  beforeEach(() => {
    handler = buildHandler();
  });

  it('collects the reported crew members', () => {
    expect(
      collect({ fo: 'jane doe', pu: 'john roe', fa: ['ann poe'] }),
    ).toEqual([
      { role: CrewRole.fo, name: 'jane doe' },
      { role: CrewRole.pu, name: 'john roe' },
      { role: CrewRole.fa, name: 'ann poe' },
    ]);
  });

  it('skips the blank object the plan reports for an unfilled crew field', () => {
    const crew = {
      pilot_id: '371340',
      cpt: '..... .....',
      fo: 'HERBERT ELLISON',
      dx: 'JEANETTE NIXON',
      pu: { '0': '   ' },
    };

    expect(collect(crew)).toEqual([
      { role: CrewRole.fo, name: 'HERBERT ELLISON' },
    ]);
  });

  it('skips crew fields the plan reports as empty objects', () => {
    expect(collect({ fo: {}, pu: {}, fa: {} })).toEqual([]);
  });

  it('skips crew fields the plan reports as blank strings', () => {
    expect(collect({ fo: '   ', pu: '', fa: ['', '  '] })).toEqual([]);
  });

  it('accepts a single flight attendant reported outside of an array', () => {
    expect(collect({ fa: 'ann poe' })).toEqual([
      { role: CrewRole.fa, name: 'ann poe' },
    ]);
  });

  it('accepts flight attendants reported as an index keyed object', () => {
    expect(collect({ fa: { '0': 'ann poe', '1': 'bob roe' } })).toEqual([
      { role: CrewRole.fa, name: 'ann poe' },
      { role: CrewRole.fa, name: 'bob roe' },
    ]);
  });

  it('skips flight attendants reported as blank or missing entries', () => {
    expect(collect({ fa: ['ann poe', {}, null, '  '] })).toEqual([
      { role: CrewRole.fa, name: 'ann poe' },
    ]);
  });

  it('collects no members when the plan omits the crew', () => {
    expect(collect(undefined)).toEqual([]);
  });

  it('counts only the cabin crew the plan actually reports', () => {
    expect(countCabinCrew({ pu: { '0': '   ' }, fa: ['ann poe', {}] })).toBe(1);
    expect(countCabinCrew({ pu: 'john roe', fa: 'ann poe' })).toBe(2);
    expect(countCabinCrew(undefined)).toBe(0);
  });
});

describe('CreateFlightFromSimbriefHandler ETOPS airport roles', () => {
  let handler: CreateFlightFromSimbriefHandler;

  function collect(
    etops: OperationalFlightPlan['etops'],
  ): AlternateAirportCandidate[] {
    return (
      handler as unknown as {
        collectAlternateCandidates: (
          ofp: OperationalFlightPlan,
        ) => AlternateAirportCandidate[];
      }
    ).collectAlternateCandidates({ etops } as OperationalFlightPlan);
  }

  function typeOf(
    candidates: AlternateAirportCandidate[],
    icaoCode: string,
  ): AirportType | undefined {
    return candidates.find((candidate) => candidate.icaoCode === icaoCode)
      ?.type;
  }

  beforeEach(() => {
    handler = buildHandler();
  });

  it('maps the entry point to its adequate airport and its diversion airport apart', () => {
    const candidates = collect({
      entry: { icao_code: 'CYYT', div_airport: { icao_code: 'CYQX' } },
      exit: { icao_code: 'EINN', div_airport: { icao_code: 'EINN' } },
    });

    expect(typeOf(candidates, 'CYYT')).toBe(AirportType.EtopsEntry);
    expect(typeOf(candidates, 'CYQX')).toBe(AirportType.EtopsSuitable);
  });

  it('keeps the adequate role when one airport is both the exit and its own diversion airport', () => {
    const candidates = collect({
      entry: { icao_code: 'CYYT', div_airport: { icao_code: 'CYQX' } },
      exit: { icao_code: 'EINN', div_airport: { icao_code: 'EINN' } },
    });

    expect(
      candidates.filter((candidate) => candidate.icaoCode === 'EINN'),
    ).toHaveLength(1);
    expect(typeOf(candidates, 'EINN')).toBe(AirportType.EtopsExit);
  });

  it('imports the suitable airports the plan publishes', () => {
    const candidates = collect({
      entry: { icao_code: 'CYYT' },
      exit: { icao_code: 'EINN' },
      suitable_airport: [{ icao_code: 'CYQX' }, { icao_code: 'BIKF' }],
    });

    expect(typeOf(candidates, 'CYQX')).toBe(AirportType.EtopsSuitable);
    expect(typeOf(candidates, 'BIKF')).toBe(AirportType.EtopsSuitable);
  });

  it('imports an airport once when it is named as both a diversion target and a suitable airport', () => {
    const candidates = collect({
      entry: { icao_code: 'CYYT', div_airport: { icao_code: 'CYQX' } },
      exit: { icao_code: 'EINN' },
      suitable_airport: { icao_code: 'CYQX' },
    });

    expect(
      candidates.filter((candidate) => candidate.icaoCode === 'CYQX'),
    ).toHaveLength(1);
  });

  it('collects nothing from a plan without an ETOPS section', () => {
    expect(collect(undefined)).toEqual([]);
  });
});

describe('CreateFlightFromSimbriefHandler destination alternates', () => {
  let handler: CreateFlightFromSimbriefHandler;

  function collect(
    alternate: OperationalFlightPlan['alternate'],
  ): AlternateAirportCandidate[] {
    return (
      handler as unknown as {
        collectAlternateCandidates: (
          ofp: OperationalFlightPlan,
        ) => AlternateAirportCandidate[];
      }
    ).collectAlternateCandidates({ alternate } as OperationalFlightPlan);
  }

  beforeEach(() => {
    handler = buildHandler();
  });

  it('imports every alternate the plan lists, in its order', () => {
    expect(collect([{ icao_code: 'KBOS' }, { icao_code: 'KPHL' }])).toEqual([
      { icaoCode: 'KBOS', type: AirportType.DestinationAlternate },
      { icaoCode: 'KPHL', type: AirportType.DestinationAlternate },
    ]);
  });

  it('imports a single alternate the plan writes outside of an array', () => {
    expect(collect({ icao_code: 'KBOS' })).toEqual([
      { icaoCode: 'KBOS', type: AirportType.DestinationAlternate },
    ]);
  });

  it('collects nothing from an alternate the plan writes as an empty element', () => {
    expect(collect({})).toEqual([]);
  });
});

function ofpWithWeights(
  payload: string,
  cargo: string,
  paxCount: string,
): OperationalFlightPlan {
  return {
    weights: { payload, cargo, pax_count: paxCount },
  } as OperationalFlightPlan;
}

describe('CreateFlightFromSimbriefHandler weight import', () => {
  let handler: CreateFlightFromSimbriefHandler;

  function toTons(input: string): number {
    return (
      handler as unknown as { ofpWeightToTons: (input: string) => number }
    ).ofpWeightToTons(input);
  }

  function massOf(ofp: OperationalFlightPlan): number | null {
    return (
      handler as unknown as {
        plannedPassengerMass: (ofp: OperationalFlightPlan) => number | null;
      }
    ).plannedPassengerMass(ofp);
  }

  beforeEach(() => {
    handler = buildHandler();
  });

  it('keeps the kilograms the plan reports', () => {
    expect(toTons('22649')).toBe(22.649);
    expect(toTons('1151')).toBe(1.151);
    expect(toTons('206523')).toBe(206.523);
  });

  it('derives the mass a plan sized its payload against', () => {
    expect(massOf(ofpWithWeights('37932', '8004', '348'))).toBe(86);
  });

  it('derives a mass lighter than the standard adult', () => {
    expect(massOf(ofpWithWeights('22600', '1200', '267'))).toBe(80.1);
  });

  it('rounds the derived mass down so the plan clears its own floor', () => {
    const mass = massOf(ofpWithWeights('22649', '1151', '267')) as number;

    expect(mass).toBe(80.5);
    expect(1151 + 267 * mass).toBeLessThanOrEqual(22649);
  });

  it('derives no mass when the plan carries no passengers', () => {
    expect(massOf(ofpWithWeights('8004', '8004', '0'))).toBeNull();
  });

  it('derives no mass when the payload does not exceed the cargo', () => {
    expect(massOf(ofpWithWeights('8004', '8004', '120'))).toBeNull();
  });
});

describe('CreateFlightFromSimbriefHandler estimated times', () => {
  let handler: CreateFlightFromSimbriefHandler;

  function estimate(times: Partial<Times>): Schedule {
    return (
      handler as unknown as {
        estimatedSchedule: (ofp: OperationalFlightPlan) => Schedule;
      }
    ).estimatedSchedule({
      times: {
        sched_out: '1767603600',
        sched_off: '1767604800',
        sched_on: '1767633000',
        sched_in: '1767633900',
        ...times,
      },
    } as OperationalFlightPlan);
  }

  beforeEach(() => {
    handler = buildHandler();
  });

  it('takes the estimated times of the plan', () => {
    expect(
      estimate({
        est_out: '1767603900',
        est_off: '1767604980',
        est_on: '1767633240',
        est_in: '1767633960',
      }),
    ).toEqual({
      offBlockTime: new Date('2026-01-05T09:05:00.000Z'),
      takeoffTime: new Date('2026-01-05T09:23:00.000Z'),
      arrivalTime: new Date('2026-01-05T17:14:00.000Z'),
      onBlockTime: new Date('2026-01-05T17:26:00.000Z'),
    });
  });

  it('falls back to the scheduled time where the plan has no estimate', () => {
    expect(estimate({ est_off: '1767604980', est_on: {} })).toEqual({
      offBlockTime: new Date('2026-01-05T09:00:00.000Z'),
      takeoffTime: new Date('2026-01-05T09:23:00.000Z'),
      arrivalTime: new Date('2026-01-05T17:10:00.000Z'),
      onBlockTime: new Date('2026-01-05T17:25:00.000Z'),
    });
  });
});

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
