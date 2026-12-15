import {
  seatedInCabin,
  seatPassengersKeepingWeights,
} from './loadsheet.calculation';
import { Loadsheet } from '../loadsheet.model';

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

describe('seatedInCabin', () => {
  const KL738 = { totalSeats: 186, cabinSizes: { business: 30, economy: 156 } };

  it('keeps the load as it stands when the flight has no cabin layout', () => {
    const current = loadsheet({ passengers: 230, payload: 30 });

    expect(seatedInCabin(current, null)).toBe(current);
  });

  it('keeps the load as it stands when it fits the cabin', () => {
    const current = loadsheet({ passengers: 150, payload: 20 });

    expect(seatedInCabin(current, KL738)).toBe(current);
  });

  it('seats no more passengers than the cabin has seats and keeps every weight, the way an accepted import does', () => {
    const current = loadsheet({
      passengers: 200,
      passengersByCabin: { business: 30, economy: 170 },
      passengerMass: 86,
      payload: 25,
      zeroFuelWeight: 120,
    });

    expect(seatedInCabin(current, KL738)).toEqual({
      ...current,
      passengers: 186,
      passengersByCabin: null,
    });
  });

  it('keeps a cabin split the cabin still fits', () => {
    const current = loadsheet({
      passengers: 150,
      passengersByCabin: { business: 20, economy: 130 },
      payload: 20,
    });

    expect(seatedInCabin(current, KL738).passengersByCabin).toEqual({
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

    expect(seatedInCabin(current, KL738).passengersByCabin).toBeNull();
  });

  it('drops a cabin split asking more of a cabin than it holds', () => {
    const current = loadsheet({
      passengers: 150,
      passengersByCabin: { business: 40, economy: 110 },
      payload: 20,
    });

    expect(seatedInCabin(current, KL738).passengersByCabin).toBeNull();
  });
});
