import {
  VerifySimbriefUserHandler,
  VerifySimbriefUserQuery,
} from './verify-simbrief-user.query';
import { SimbriefClient } from '../../../../core/provider/simbrief/client/simbrief.client';
import { SimbriefUserNotFoundError } from '../../../../core/provider/simbrief/error/simbrief.error';
import { OperationalFlightPlan } from '../../../../core/provider/simbrief/type/simbrief.types';
import { GetAirportByIcaoCodeQuery } from '../../../airports/application/query/get-airport-by-icao-code.query';
import { AirportByIcaoCodeNotFoundError } from '../../../airports/model/error/airport.error';
import { QueryBus } from '@nestjs/cqrs';
import { FindAircraftIdByRegistrationQuery } from '../../../aircraft/application/query/find-aircraft-id-by-registration.query';
import { GetSeatCapacityQuery } from '../../../manifest/application/query/get-seat-capacity.query';

const ofp = {
  fetch: { userid: '987654', status: 'Success' },
  params: { time_generated: '1786892517' },
  general: { icao_airline: 'DLH', flight_number: '0400' },
  origin: { icao_code: 'EDDF', iata_code: 'FRA', name: 'FRANKFURT INTL' },
  destination: { icao_code: 'EPWA', iata_code: 'WAW', name: 'WARSAW CHOPIN' },
  aircraft: { reg: 'D-AIRC', icaocode: 'A320', name: 'A320-200' },
  times: { sched_out: '1786891620', sched_in: '1786898820' },
  weights: { pax_count: '148' },
} as OperationalFlightPlan;

type KnownAirports = Record<string, { iataCode: string; city: string }>;

type Fleet = Record<string, { id: string; seats: number | null }>;

function handlerReturning(
  plan: OperationalFlightPlan | null,
  knownAirports: KnownAirports = {},
  fleet: Fleet = {},
): VerifySimbriefUserHandler {
  const client = {
    findOperationalFlightPlan: () => Promise.resolve(plan),
  } as unknown as SimbriefClient;
  const queryBus = {
    execute: (query: unknown) => {
      if (query instanceof FindAircraftIdByRegistrationQuery) {
        return Promise.resolve(fleet[query.registration]?.id ?? null);
      }

      if (query instanceof GetSeatCapacityQuery) {
        const seats = Object.values(fleet).find(
          (aircraft) => aircraft.id === query.aircraftId,
        )?.seats;

        return Promise.resolve(
          seats == null ? null : { totalSeats: seats, cabinSizes: {} },
        );
      }

      const known =
        knownAirports[(query as GetAirportByIcaoCodeQuery).icaoCode];

      return known
        ? Promise.resolve({
            iataCode: known.iataCode,
            city: { name: known.city },
          })
        : Promise.reject(new AirportByIcaoCodeNotFoundError());
    },
  } as unknown as QueryBus;

  return new VerifySimbriefUserHandler(client, queryBus);
}

describe('VerifySimbriefUserHandler', () => {
  it('reports the most recent flight plan of the account', async () => {
    const account = await handlerReturning(ofp).execute(
      new VerifySimbriefUserQuery('987654'),
    );

    expect(account).toEqual({
      simbriefUserId: '987654',
      latestFlight: {
        callsign: 'DLH0400',
        origin: {
          icaoCode: 'EDDF',
          iataCode: 'FRA',
          city: null,
          name: 'FRANKFURT INTL',
        },
        destination: {
          icaoCode: 'EPWA',
          iataCode: 'WAW',
          city: null,
          name: 'WARSAW CHOPIN',
        },
        aircraft: {
          registration: 'D-AIRC',
          type: 'A320',
          name: 'A320-200',
          seats: null,
        },
        passengers: 148,
        scheduledOffBlockTime: new Date('2026-08-16T14:47:00.000Z'),
        scheduledOnBlockTime: new Date('2026-08-16T16:47:00.000Z'),
        generatedAt: new Date('2026-08-16T15:01:57.000Z'),
      },
    });
  });

  it('reports the fields the plan leaves empty as null', async () => {
    const sparse = {
      params: {},
      general: { icao_airline: 'DLH', flight_number: '0400' },
      origin: { icao_code: 'EDDF', iata_code: {}, name: {} },
      destination: { icao_code: 'EPWA' },
      aircraft: { reg: 'D-AIRC' },
      times: {},
    } as unknown as OperationalFlightPlan;

    const account = await handlerReturning(sparse).execute(
      new VerifySimbriefUserQuery('987654'),
    );

    expect(account.latestFlight).toEqual({
      callsign: 'DLH0400',
      origin: { icaoCode: 'EDDF', iataCode: null, city: null, name: null },
      destination: { icaoCode: 'EPWA', iataCode: null, city: null, name: null },
      aircraft: { registration: 'D-AIRC', type: null, name: null, seats: null },
      passengers: null,
      scheduledOffBlockTime: null,
      scheduledOnBlockTime: null,
      generatedAt: null,
    });
  });

  it('takes the IATA code and city of an airport MyPreflight knows', async () => {
    const sparse = {
      params: {},
      general: { icao_airline: 'DLH', flight_number: '0400' },
      origin: { icao_code: 'EDDF', iata_code: {}, name: {} },
      destination: {
        icao_code: 'EPWA',
        iata_code: 'WAW',
        name: 'WARSAW CHOPIN',
      },
      aircraft: { reg: 'D-AIRC' },
      times: {},
    } as unknown as OperationalFlightPlan;

    const account = await handlerReturning(sparse, {
      EDDF: { iataCode: 'FRA', city: 'Frankfurt' },
    }).execute(new VerifySimbriefUserQuery('987654'));

    expect(account.latestFlight.origin).toEqual({
      icaoCode: 'EDDF',
      iataCode: 'FRA',
      city: 'Frankfurt',
      name: null,
    });
    expect(account.latestFlight.destination).toEqual({
      icaoCode: 'EPWA',
      iataCode: 'WAW',
      city: null,
      name: 'WARSAW CHOPIN',
    });
  });

  it('gives the seats of the cabin layout the fleet holds for the registration', async () => {
    const account = await handlerReturning(
      ofp,
      {},
      {
        'D-AIRC': { id: '9f5da1a4-f09e-4961-8299-82d688337d1f', seats: 144 },
      },
    ).execute(new VerifySimbriefUserQuery('987654'));

    expect(account.latestFlight.passengers).toBe(148);
    expect(account.latestFlight.aircraft.seats).toBe(144);
  });

  it('gives no seats for an aircraft in the fleet without a cabin layout', async () => {
    const account = await handlerReturning(
      ofp,
      {},
      {
        'D-AIRC': { id: '9f5da1a4-f09e-4961-8299-82d688337d1f', seats: null },
      },
    ).execute(new VerifySimbriefUserQuery('987654'));

    expect(account.latestFlight.aircraft.seats).toBeNull();
  });

  it('gives no passenger count when the plan reports something else than a number', async () => {
    const account = await handlerReturning({
      ...ofp,
      weights: { pax_count: 'n/a' },
    } as OperationalFlightPlan).execute(new VerifySimbriefUserQuery('987654'));

    expect(account.latestFlight.passengers).toBeNull();
  });

  it('rejects a user ID Simbrief does not know', async () => {
    await expect(
      handlerReturning(null).execute(new VerifySimbriefUserQuery('999999')),
    ).rejects.toThrow(SimbriefUserNotFoundError);
  });
});
