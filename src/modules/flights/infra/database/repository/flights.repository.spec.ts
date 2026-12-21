import { FlightsRepository } from './flights.repository';
import { flightAggregateRow } from './flight-aggregate.fixture';
import { FlightAggregateRow } from './flight-aggregate.mapper';
import {
  FlightChangedConcurrentlyError,
  FlightDoesNotExistError,
} from '../../../model/error/flight.error';
import { ConflictError } from '../../../../../core/errors/domain-error';
import { FlightActor } from '../../../model/flight.model';
import { FlightEventScope } from '../../../model/event.model';
import { FlightStatus, FlightTracking } from '../../../model/flight.model';
import {
  FIXTURE_FLIGHT_ID,
  flightIn,
} from '../../../model/aggregate/flight.fixture';
import { AirportType } from '../../../../airports/model/airport.model';
import { OutlinePoint } from '../../../model/path-outline.model';

const PILOT: FlightActor = { id: 'pilot-1', scope: FlightEventScope.User };
const DETECTOR: FlightActor = { id: null, scope: FlightEventScope.User };
const OPERATIONS: FlightActor = {
  id: 'operations-1',
  scope: FlightEventScope.Operations,
};
const PILOT_TIME = new Date('2025-01-01T13:02:00.000Z');
const DETECTED_TIME = new Date('2025-01-01T13:03:00.000Z');

type Where = { id: string; status?: string; captainId?: string | null };

type FindUniqueArgs = { where: Where };

type UpdateManyArgs = {
  where: Where;
  data: Partial<FlightAggregateRow>;
};

function databaseHolding(stored: FlightAggregateRow) {
  const row = { ...stored };

  return {
    row,
    flight: {
      findUnique: jest.fn(async ({ where }: FindUniqueArgs) =>
        where.id === row.id ? { ...row, airports: [...row.airports] } : null,
      ),
      updateMany: jest.fn(async ({ where, data }: UpdateManyArgs) => {
        if (
          where.id !== row.id ||
          where.status !== row.status ||
          where.captainId !== row.captainId
        ) {
          return { count: 0 };
        }

        Object.assign(row, data);

        return { count: 1 };
      }),
    },
  };
}

async function conflictOf(save: Promise<void>): Promise<unknown> {
  return save.then(
    () => null,
    (error: unknown) => error,
  );
}

describe('FlightsRepository', () => {
  describe('two requests changing the same flight', () => {
    it('refuses the later of two off-block reports with a 409 and keeps the first', async () => {
      const database = databaseHolding(
        flightAggregateRow({ status: FlightStatus.BoardingFinished }),
      );
      const repository = new FlightsRepository(database as never);
      const pilot = await repository.load(FIXTURE_FLIGHT_ID);
      const detector = await repository.load(FIXTURE_FLIGHT_ID);

      pilot.reportOffBlock(PILOT, PILOT_TIME, false);
      detector.reportOffBlock(DETECTOR, DETECTED_TIME, true);
      await repository.save(pilot);
      const error = await conflictOf(repository.save(detector));

      expect(error).toBeInstanceOf(FlightChangedConcurrentlyError);
      expect(error).toBeInstanceOf(ConflictError);
      expect(error).toMatchObject({
        status: 409,
        message:
          'Flight was changed by another request. Reload it and try again.',
      });
      expect(database.row.status).toBe(FlightStatus.TaxiingOut);
      expect(database.row.actualOffBlockTime).toEqual(PILOT_TIME);
    });

    it('refuses an edit whose status rule stopped holding before it was saved', async () => {
      const database = databaseHolding(
        flightAggregateRow({ status: FlightStatus.TaxiingOut }),
      );
      const repository = new FlightsRepository(database as never);
      const pilot = await repository.load(FIXTURE_FLIGHT_ID);
      const detector = await repository.load(FIXTURE_FLIGHT_ID);

      pilot.changeAtcCallsign(PILOT, 'DLH5PJ');
      detector.reportTakeoff(DETECTOR, DETECTED_TIME, true);
      await repository.save(detector);
      const error = await conflictOf(repository.save(pilot));

      expect(error).toBeInstanceOf(FlightChangedConcurrentlyError);
      expect(database.row.status).toBe(FlightStatus.InCruise);
      expect(database.row.atcCallsign).toBeNull();
    });

    it('refuses a check-in when Operations gave the flight to another captain first', async () => {
      const database = databaseHolding(
        flightAggregateRow({
          status: FlightStatus.Ready,
          captainId: 'pilot-1',
        }),
      );
      const repository = new FlightsRepository(database as never);
      const pilot = await repository.load(FIXTURE_FLIGHT_ID);
      const operations = await repository.load(FIXTURE_FLIGHT_ID);

      operations.assignCaptain(OPERATIONS, 'pilot-2');
      pilot.checkIn('pilot-1', {});
      await repository.save(operations);
      const error = await conflictOf(repository.save(pilot));

      expect(error).toBeInstanceOf(FlightChangedConcurrentlyError);
      expect(database.row.status).toBe(FlightStatus.Ready);
      expect(database.row.captainId).toBe('pilot-2');
    });
  });

  describe('save', () => {
    it('writes only the changed columns, conditioned on the status and captain it loaded', async () => {
      const database = databaseHolding(
        flightAggregateRow({ status: FlightStatus.BoardingFinished }),
      );
      const repository = new FlightsRepository(database as never);
      const flight = await repository.load(FIXTURE_FLIGHT_ID);

      flight.reportOffBlock(PILOT, PILOT_TIME, false);
      await repository.save(flight);

      expect(database.flight.updateMany).toHaveBeenCalledWith({
        where: {
          id: FIXTURE_FLIGHT_ID,
          status: FlightStatus.BoardingFinished,
          captainId: null,
        },
        data: {
          status: FlightStatus.TaxiingOut,
          actualOffBlockTime: PILOT_TIME,
        },
      });
    });

    it('conditions the next save on the status it last wrote', async () => {
      const database = databaseHolding(
        flightAggregateRow({ status: FlightStatus.BoardingFinished }),
      );
      const repository = new FlightsRepository(database as never);
      const flight = await repository.load(FIXTURE_FLIGHT_ID);

      flight.reportOffBlock(PILOT, PILOT_TIME, false);
      await repository.save(flight);
      flight.reportTakeoff(PILOT, DETECTED_TIME, false);
      await repository.save(flight);

      const [, second] = database.flight.updateMany.mock.calls;
      expect(second[0].where).toEqual({
        id: FIXTURE_FLIGHT_ID,
        status: FlightStatus.TaxiingOut,
        captainId: null,
      });
      expect(database.row.status).toBe(FlightStatus.InCruise);
    });

    it('writes nothing when nothing changed', async () => {
      const database = databaseHolding(
        flightAggregateRow({ tracking: FlightTracking.Private }),
      );
      const repository = new FlightsRepository(database as never);
      const flight = await repository.load(FIXTURE_FLIGHT_ID);

      flight.changeTracking(FlightTracking.Private);
      await repository.save(flight);

      expect(database.flight.updateMany).not.toHaveBeenCalled();
    });

    it('refuses a flight it did not load', async () => {
      const database = databaseHolding(flightAggregateRow());
      const repository = new FlightsRepository(database as never);

      await expect(
        repository.save(flightIn(FlightStatus.Created)),
      ).rejects.toThrow('was not loaded by this repository');
      expect(database.flight.updateMany).not.toHaveBeenCalled();
    });
  });

  describe('findMyFlightHistory', () => {
    const OPERATOR = {
      id: 'operator-1',
      icaoCode: 'DLH',
      iataCode: 'LH',
      shortName: 'Lufthansa',
      logoUrl: null,
    };
    const FRANKFURT = {
      id: 'frankfurt',
      icaoCode: 'EDDF',
      iataCode: 'FRA',
      name: 'Frankfurt am Main',
      location: { latitude: 50.0333, longitude: 8.5706 },
      city: { id: 'city-frankfurt', name: 'Frankfurt' },
    };
    const NEW_YORK = {
      id: 'new-york',
      icaoCode: 'KJFK',
      iataCode: 'JFK',
      name: 'John F. Kennedy International',
      location: { latitude: 40.6413, longitude: -73.7781 },
      city: { id: 'city-new-york', name: 'New York' },
    };
    const OFF_BLOCK = new Date('2026-10-12T09:05:00Z');
    const ON_BLOCK = new Date('2026-10-12T17:40:00Z');

    function historyRow(
      id: string,
      pathOutline: OutlinePoint[] | null,
      airportTypes: AirportType[] = [
        AirportType.Destination,
        AirportType.Departure,
      ],
    ) {
      return {
        id,
        flightNumber: 'LH400',
        actualOffBlockTime: OFF_BLOCK,
        actualOnBlockTime: ON_BLOCK,
        pathOutline,
        operator: OPERATOR,
        airports: airportTypes.map((airportType) => ({
          airportType,
          airport: airportType === AirportType.Departure ? FRANKFURT : NEW_YORK,
        })),
      };
    }

    function historyEntry(id: string, path: OutlinePoint[] | null) {
      return {
        id,
        flightNumber: 'LH400',
        operator: OPERATOR,
        departureAirport: FRANKFURT,
        destinationAirport: NEW_YORK,
        actualOffBlockTime: OFF_BLOCK,
        actualOnBlockTime: ON_BLOCK,
        path,
      };
    }

    it('reads the closed flights the captain flew, latest off-block first, and answers a path only where one has two points or more', async () => {
      const flown: OutlinePoint[] = [
        [50.0333, 8.5706],
        [55.1, -20.2],
        [40.6413, -73.7781],
      ];
      const findMany = jest.fn(async () => [
        historyRow('flown', flown),
        historyRow('never-tracked', null),
        historyRow('one-report', [[50.0333, 8.5706]]),
      ]);
      const repository = new FlightsRepository({
        flight: { findMany },
      } as never);

      const history = await repository.findMyFlightHistory('pilot-1');

      expect(findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { captainId: 'pilot-1', status: FlightStatus.Closed },
          orderBy: [
            { actualOffBlockTime: { sort: 'desc', nulls: 'last' } },
            { createdAt: 'desc' },
            { id: 'asc' },
          ],
        }),
      );
      expect(history).toEqual([
        historyEntry('flown', flown),
        historyEntry('never-tracked', null),
        historyEntry('one-report', null),
      ]);
    });

    it('leaves out a flight missing its departure or destination rather than drawing it at 0°, 0°', async () => {
      const findMany = jest.fn(async () => [
        historyRow('no-destination', null, [AirportType.Departure]),
        historyRow('whole', null),
      ]);
      const repository = new FlightsRepository({
        flight: { findMany },
      } as never);

      const history = await repository.findMyFlightHistory('pilot-1');

      expect(history.map((entry) => entry.id)).toEqual(['whole']);
    });
  });

  describe('load', () => {
    it('answers that a missing flight does not exist', async () => {
      const database = databaseHolding(flightAggregateRow());
      const repository = new FlightsRepository(database as never);

      await expect(
        repository.load('3f1c0a52-6c1e-4e8e-9a51-1b2a3c4d5e6f'),
      ).rejects.toBeInstanceOf(FlightDoesNotExistError);
    });
  });
});
