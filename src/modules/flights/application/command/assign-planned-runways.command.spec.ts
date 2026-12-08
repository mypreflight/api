import {
  AssignPlannedRunwaysCommand,
  AssignPlannedRunwaysHandler,
} from './assign-planned-runways.command';
import { GetRunwayByDesignatorQuery } from '../../../airports/application/query/runway/get-runway-by-designator.query';
import { FlightStatus } from '../../model/flight.model';
import { flightIn } from '../../model/aggregate/flight.fixture';
import { InvalidStatusToAssignPlannedRunwaysError } from '../../model/error/flight.error';
import {
  ArrivalRunwayWasChangedEvent,
  DepartureRunwayWasChangedEvent,
} from '../../../../core/domain/events/dto/flight.events';
import { Flight } from '../../model/aggregate/flight.aggregate';

const FLIGHT_ID = '08d3e09a-f26e-4c24-84fe-f7d54b86874a';
const DEPARTURE_AIRPORT_ID = 'e89cb463-8c0b-4fdc-a819-d49e1d377062';
const ARRIVAL_AIRPORT_ID = '5fa6d29b-e502-4d41-bf11-b6ea759dc98c';
const DEPARTURE_RUNWAY_ID = '4a204915-dcbb-48e4-bae0-e713764abc5f';
const ARRIVAL_RUNWAY_ID = '4d4985e1-1402-4bcd-afc9-c1bf71d26b5e';

const DEPARTURE = { airportId: DEPARTURE_AIRPORT_ID, designator: '07C' };
const ARRIVAL = { airportId: ARRIVAL_AIRPORT_ID, designator: '04L' };

describe('AssignPlannedRunwaysHandler', () => {
  let queryBus: { execute: jest.Mock };
  let flightsRepository: { load: jest.Mock; save: jest.Mock };
  let domainEvents: { emitRecordedAsync: jest.Mock };
  let flight: Flight;
  let handler: AssignPlannedRunwaysHandler;

  function runwaysFound(runwayIds: Record<string, string | null>): void {
    queryBus.execute.mockImplementation((query: GetRunwayByDesignatorQuery) =>
      Promise.resolve(runwayIds[query.airportId] ?? null),
    );
  }

  beforeEach(() => {
    flight = flightIn(FlightStatus.CheckedIn);
    queryBus = { execute: jest.fn() };
    flightsRepository = {
      load: jest.fn().mockResolvedValue(flight),
      save: jest.fn().mockResolvedValue(undefined),
    };
    domainEvents = {
      emitRecordedAsync: jest.fn(async (aggregate: Flight) => {
        aggregate.uncommit();
      }),
    };
    handler = new AssignPlannedRunwaysHandler(
      queryBus as never,
      flightsRepository as never,
      domainEvents as never,
    );
  });

  it('looks each planned runway up by its designator at its airport', async () => {
    runwaysFound({});

    await handler.execute(
      new AssignPlannedRunwaysCommand(FLIGHT_ID, DEPARTURE, ARRIVAL),
    );

    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetRunwayByDesignatorQuery(DEPARTURE_AIRPORT_ID, '07C'),
    );
    expect(queryBus.execute).toHaveBeenCalledWith(
      new GetRunwayByDesignatorQuery(ARRIVAL_AIRPORT_ID, '04L'),
    );
  });

  it('fills the runways found, saves the flight and publishes the changes', async () => {
    runwaysFound({
      [DEPARTURE_AIRPORT_ID]: DEPARTURE_RUNWAY_ID,
      [ARRIVAL_AIRPORT_ID]: ARRIVAL_RUNWAY_ID,
    });
    const recorded: unknown[] = [];
    domainEvents.emitRecordedAsync.mockImplementation(
      async (aggregate: Flight) => {
        recorded.push(...aggregate.getUncommittedEvents());
        aggregate.uncommit();
      },
    );

    await handler.execute(
      new AssignPlannedRunwaysCommand(FLIGHT_ID, DEPARTURE, ARRIVAL),
    );

    expect(flightsRepository.load).toHaveBeenCalledWith(FLIGHT_ID);
    expect(flightsRepository.save).toHaveBeenCalledWith(flight);
    expect(flight.snapshot()).toMatchObject({
      departureRunwayId: DEPARTURE_RUNWAY_ID,
      arrivalRunwayId: ARRIVAL_RUNWAY_ID,
    });
    expect(recorded).toEqual([
      expect.any(DepartureRunwayWasChangedEvent),
      expect.any(ArrivalRunwayWasChangedEvent),
    ]);
  });

  it('fills only the side the plan names', async () => {
    runwaysFound({ [ARRIVAL_AIRPORT_ID]: ARRIVAL_RUNWAY_ID });

    await handler.execute(
      new AssignPlannedRunwaysCommand(FLIGHT_ID, null, ARRIVAL),
    );

    expect(queryBus.execute).toHaveBeenCalledTimes(1);
    expect(flight.snapshot()).toMatchObject({
      departureRunwayId: null,
      arrivalRunwayId: ARRIVAL_RUNWAY_ID,
    });
  });

  it('leaves the flight alone when no planned runway exists at its airport', async () => {
    runwaysFound({});

    await handler.execute(
      new AssignPlannedRunwaysCommand(FLIGHT_ID, DEPARTURE, ARRIVAL),
    );

    expect(flightsRepository.load).not.toHaveBeenCalled();
    expect(flightsRepository.save).not.toHaveBeenCalled();
    expect(domainEvents.emitRecordedAsync).not.toHaveBeenCalled();
  });

  it('refuses a flight that has finished boarding', async () => {
    flightsRepository.load.mockResolvedValue(
      flightIn(FlightStatus.BoardingFinished),
    );
    runwaysFound({ [DEPARTURE_AIRPORT_ID]: DEPARTURE_RUNWAY_ID });

    await expect(
      handler.execute(
        new AssignPlannedRunwaysCommand(FLIGHT_ID, DEPARTURE, null),
      ),
    ).rejects.toThrow(InvalidStatusToAssignPlannedRunwaysError);
    expect(flightsRepository.save).not.toHaveBeenCalled();
    expect(domainEvents.emitRecordedAsync).not.toHaveBeenCalled();
  });
});
