import {
  capPassengersAtSeatCapacity,
  regeneratedLoadsheet,
  seatPassengersKeepingWeights,
} from './loadsheet.calculation';
import { assertPayloadAccountsForLoad } from '../policy/loadsheet.policy';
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

describe('seatPassengersKeepingWeights', () => {
  const planned = loadsheet({
    passengers: 348,
    passengerMass: 86,
    cargo: 8.004,
    payload: 37.932,
    zeroFuelWeight: 206.523,
  });

  it('keeps a load that fits the cabin', () => {
    expect(seatPassengersKeepingWeights(planned, 348)).toBe(planned);
  });

  it('keeps the load when the aircraft has no cabin layout', () => {
    expect(seatPassengersKeepingWeights(planned, null)).toBe(planned);
  });

  it('keeps a load that gives no passenger count', () => {
    const unknown = loadsheet({ passengers: Number.NaN });

    expect(seatPassengersKeepingWeights(unknown, 220)).toBe(unknown);
  });

  it('seats no more passengers than the cabin has seats', () => {
    expect(seatPassengersKeepingWeights(planned, 220).passengers).toBe(220);
  });

  it('keeps every weight and the planned passenger mass as planned', () => {
    const seated = seatPassengersKeepingWeights(planned, 220);

    expect(seated).toMatchObject({
      payload: 37.932,
      zeroFuelWeight: 206.523,
      cargo: 8.004,
      blockFuel: 10,
      passengerMass: 86,
    });
  });

  it('drops a cabin breakdown that counted the passengers left off', () => {
    const withBreakdown = loadsheet({
      passengers: 300,
      passengersByCabin: { business: 40, economy: 260 },
    });

    expect(
      seatPassengersKeepingWeights(withBreakdown, 220).passengersByCabin,
    ).toBeNull();
  });
});

describe('capPassengersAtSeatCapacity', () => {
  const planned = loadsheet({
    passengers: 348,
    passengerMass: 86,
    cargo: 8.004,
    payload: 37.932,
    zeroFuelWeight: 206.523,
  });

  it('keeps a load that fits the cabin', () => {
    expect(capPassengersAtSeatCapacity(planned, 364)).toBe(planned);
  });

  it('keeps a load that fills the cabin exactly', () => {
    expect(capPassengersAtSeatCapacity(planned, 348)).toBe(planned);
  });

  it('keeps the load when the aircraft has no cabin layout', () => {
    expect(capPassengersAtSeatCapacity(planned, null)).toBe(planned);
  });

  it('seats no more passengers than the cabin has seats', () => {
    expect(capPassengersAtSeatCapacity(planned, 220).passengers).toBe(220);
  });

  it('takes the mass of every passenger left behind off the payload and the zero fuel weight', () => {
    const capped = capPassengersAtSeatCapacity(planned, 220);

    expect(capped.payload).toBe(26.924);
    expect(capped.zeroFuelWeight).toBe(195.515);
  });

  it('keeps the cargo, the fuel and the planned passenger mass', () => {
    const capped = capPassengersAtSeatCapacity(planned, 220);

    expect(capped.cargo).toBe(8.004);
    expect(capped.blockFuel).toBe(10);
    expect(capped.passengerMass).toBe(86);
  });

  it('leaves a payload that still accounts for the load it carries', () => {
    const capped = capPassengersAtSeatCapacity(planned, 220);

    expect(() => assertPayloadAccountsForLoad(capped)).not.toThrow();
  });

  it('drops a cabin breakdown it can no longer honour', () => {
    const withBreakdown = loadsheet({
      passengers: 300,
      passengersByCabin: { business: 40, economy: 260 },
      payload: 40,
    });

    expect(
      capPassengersAtSeatCapacity(withBreakdown, 220).passengersByCabin,
    ).toBeNull();
  });

  it('weighs the passengers left behind at the standard adult when no mass is recorded', () => {
    const unplanned = loadsheet({ passengers: 230, payload: 30 });
    const capped = capPassengersAtSeatCapacity(unplanned, 220);

    expect(capped.payload).toBe(
      Math.round((30 - (10 * STANDARD_ADULT_KG) / 1000) * 1000) / 1000,
    );
  });
});

describe('regeneratedLoadsheet', () => {
  const KL738 = { totalSeats: 186, cabinSizes: { business: 30, economy: 156 } };

  it('issues the load again as it stands when the aircraft has no cabin layout', () => {
    const current = loadsheet({ passengers: 230, payload: 30 });

    expect(regeneratedLoadsheet(current, null)).toBe(current);
  });

  it('issues the load again as it stands when it fits the cabin', () => {
    const current = loadsheet({ passengers: 150, payload: 20 });

    expect(regeneratedLoadsheet(current, KL738)).toBe(current);
  });

  it('offloads the passengers the cabin has no seats for, the way an import does', () => {
    const current = loadsheet({
      passengers: 200,
      passengerMass: 86,
      payload: 25,
      zeroFuelWeight: 120,
    });

    expect(regeneratedLoadsheet(current, KL738)).toEqual(
      capPassengersAtSeatCapacity(current, KL738.totalSeats),
    );
  });

  it('keeps a cabin split the cabin still fits', () => {
    const current = loadsheet({
      passengers: 150,
      passengersByCabin: { business: 20, economy: 130 },
      payload: 20,
    });

    expect(regeneratedLoadsheet(current, KL738).passengersByCabin).toEqual({
      business: 20,
      economy: 130,
    });
  });

  it('drops a cabin split naming a cabin the aircraft no longer has', () => {
    const current = loadsheet({
      passengers: 150,
      passengersByCabin: { first: 8, economy: 142 },
      payload: 20,
    });

    expect(regeneratedLoadsheet(current, KL738).passengersByCabin).toBeNull();
  });

  it('drops a cabin split asking more of a cabin than it holds', () => {
    const current = loadsheet({
      passengers: 150,
      passengersByCabin: { business: 40, economy: 110 },
      payload: 20,
    });

    expect(regeneratedLoadsheet(current, KL738).passengersByCabin).toBeNull();
  });
});
