import { FlightStatus } from '../flight.model';
import {
  assertCanUpdatePreliminaryLoadsheet,
  assertPayloadAccountsForLoad,
  assertPreliminaryLoadsheetToRegenerate,
  isManifestRedrawnUnderCaptain,
} from './loadsheet.policy';
import {
  InvalidStatusToUpdateLoadsheetError,
  NoPreliminaryLoadsheetToRegenerateError,
  PayloadBelowLoadError,
} from '../error/flight.error';
import { Loadsheet } from '../loadsheet.model';
import { STANDARD_ADULT_KG } from '../../../manifest/model/baggage.model';

function loadsheet(overrides: Partial<Loadsheet>): Loadsheet {
  return {
    flightCrew: { pilots: 2, reliefPilots: 0, cabinCrew: 6 },
    passengers: 0,
    cargo: 0,
    payload: 0,
    zeroFuelWeight: 100,
    blockFuel: 10,
    ...overrides,
  } as Loadsheet;
}

const BEFORE_BOARDING_FINISHES = [
  FlightStatus.Created,
  FlightStatus.Ready,
  FlightStatus.CheckedIn,
  FlightStatus.BoardingStarted,
];

const UNDER_CAPTAIN = [FlightStatus.CheckedIn, FlightStatus.BoardingStarted];

describe('assertCanUpdatePreliminaryLoadsheet', () => {
  it.each(Object.values(FlightStatus))(
    'takes a preliminary loadsheet only until boarding finishes, here %s',
    (status) => {
      const check = () => assertCanUpdatePreliminaryLoadsheet(status);

      if (BEFORE_BOARDING_FINISHES.includes(status)) {
        expect(check).not.toThrow();
      } else {
        expect(check).toThrow(InvalidStatusToUpdateLoadsheetError);
      }
    },
  );
});

describe('isManifestRedrawnUnderCaptain', () => {
  it.each(Object.values(FlightStatus))(
    'tells the captain of a manifest drawn after check-in and before boarding finishes, here %s',
    (status) => {
      expect(isManifestRedrawnUnderCaptain(status)).toBe(
        UNDER_CAPTAIN.includes(status),
      );
    },
  );
});

describe('assertPreliminaryLoadsheetToRegenerate', () => {
  it('refuses to regenerate a flight with no preliminary loadsheet', () => {
    expect(() => assertPreliminaryLoadsheetToRegenerate(null)).toThrow(
      NoPreliminaryLoadsheetToRegenerateError,
    );
  });

  it('regenerates the preliminary loadsheet a flight has', () => {
    expect(() =>
      assertPreliminaryLoadsheetToRegenerate(loadsheet({ passengers: 180 })),
    ).not.toThrow();
  });
});

describe('assertPayloadAccountsForLoad', () => {
  it('rejects a payload smaller than the cargo it declares', () => {
    const sheet = loadsheet({ payload: 4, cargo: 7, passengers: 188 });

    expect(() => assertPayloadAccountsForLoad(sheet)).toThrow(
      PayloadBelowLoadError,
    );
  });

  it('rejects a payload that covers the cargo but not the passengers', () => {
    const sheet = loadsheet({ payload: 7.5, cargo: 7, passengers: 188 });

    expect(() => assertPayloadAccountsForLoad(sheet)).toThrow(
      PayloadBelowLoadError,
    );
  });

  it('accepts a payload accounting for the load exactly', () => {
    const passengers = 188;
    const cargoTons = 7;
    const payload = cargoTons + (passengers * STANDARD_ADULT_KG) / 1000;
    const sheet = loadsheet({ payload, cargo: cargoTons, passengers });

    expect(() => assertPayloadAccountsForLoad(sheet)).not.toThrow();
  });

  it('accepts a payload leaving room for baggage', () => {
    const sheet = loadsheet({ payload: 25, cargo: 7, passengers: 188 });

    expect(() => assertPayloadAccountsForLoad(sheet)).not.toThrow();
  });

  it('accepts an empty flight', () => {
    const sheet = loadsheet({ payload: 0, cargo: 0, passengers: 0 });

    expect(() => assertPayloadAccountsForLoad(sheet)).not.toThrow();
  });

  it('names the shortfall it rejected', () => {
    const sheet = loadsheet({ payload: 4, cargo: 7, passengers: 100 });

    expect(() => assertPayloadAccountsForLoad(sheet)).toThrow(
      'Payload of 4000 kg cannot carry 15400 kg of cargo and passengers.',
    );
  });

  it('accepts a payload planned at a lighter passenger', () => {
    const sheet = loadsheet({
      payload: 22.6,
      cargo: 1.2,
      passengers: 267,
      passengerMass: 80,
    });

    expect(() => assertPayloadAccountsForLoad(sheet)).not.toThrow();
  });

  it('rejects that same payload once no mass is recorded', () => {
    const sheet = loadsheet({ payload: 22.6, cargo: 1.2, passengers: 267 });

    expect(() => assertPayloadAccountsForLoad(sheet)).toThrow(
      'Payload of 22600 kg cannot carry 23628 kg of cargo and passengers.',
    );
  });

  it('rejects a payload short of the mass it was planned with', () => {
    const sheet = loadsheet({
      payload: 22.5,
      cargo: 1.2,
      passengers: 267,
      passengerMass: 80,
    });

    expect(() => assertPayloadAccountsForLoad(sheet)).toThrow(
      PayloadBelowLoadError,
    );
  });

  it('rests on the cargo alone when no passengers are carried', () => {
    const sheet = loadsheet({ payload: 7, cargo: 7, passengers: 0 });

    expect(() => assertPayloadAccountsForLoad(sheet)).not.toThrow();
  });
});
