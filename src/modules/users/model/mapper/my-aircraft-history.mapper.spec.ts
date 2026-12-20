import { findAirframeByType } from '../../../airframes/data/airframes';
import { MyFlightHistoryAirport } from '../../../flights/model/my-flight-history.model';
import { MyAircraftHistoryLeg } from '../my-aircraft-history.model';
import { groupLegsByAircraft } from './my-aircraft-history.mapper';

function airport(iataCode: string): MyFlightHistoryAirport {
  return {
    id: `airport-${iataCode}`,
    icaoCode: `X${iataCode}`,
    iataCode,
    name: `${iataCode} Airport`,
    city: { id: `city-${iataCode}`, name: iataCode },
    location: { latitude: 0, longitude: 0 },
  };
}

function leg(
  aircraftId: string,
  flightNumber: string,
  operatorCode: string,
): MyAircraftHistoryLeg {
  return {
    aircraft: {
      id: aircraftId,
      registration: aircraftId.toUpperCase(),
      airframe: findAirframeByType('A359')!,
      livery: 'Standard',
      isConfirmed: true,
      lastAirport: airport('HEL'),
      lastAirportUpdatedAt: new Date('2026-12-14T22:15:00.000Z'),
    },
    operator: {
      id: `operator-${operatorCode}`,
      icaoCode: operatorCode,
      iataCode: operatorCode.slice(0, 2),
      shortName: operatorCode,
      logoUrl: null,
    },
    flight: {
      id: `flight-${flightNumber}`,
      flightNumber,
      departureAirport: airport('HND'),
      destinationAirport: airport('HEL'),
      landingAirport: airport('HEL'),
      actualOffBlockTime: null,
      actualOnBlockTime: null,
    },
  };
}

describe('groupLegsByAircraft', () => {
  it('answers each aircraft once, in the order its latest leg comes', () => {
    const entries = groupLegsByAircraft([
      leg('oh-lwl', 'AY62', 'FIN'),
      leg('oh-lwc', 'AY660', 'FIN'),
      leg('oh-lwl', 'AY61', 'FIN'),
    ]);

    expect(entries.map((entry) => entry.id)).toEqual(['oh-lwl', 'oh-lwc']);
  });

  it('keeps every leg of an aircraft in the order they came', () => {
    const [entry] = groupLegsByAircraft([
      leg('oh-lwl', 'AY62', 'FIN'),
      leg('oh-lwl', 'AY61', 'FIN'),
      leg('oh-lwl', 'AY544', 'FIN'),
    ]);

    expect(entry.flights.map((flight) => flight.flightNumber)).toEqual([
      'AY62',
      'AY61',
      'AY544',
    ]);
  });

  it('names the operator of the latest leg', () => {
    const [entry] = groupLegsByAircraft([
      leg('d-aidx', 'DE1015', 'CFG'),
      leg('d-aidx', 'LH1015', 'DLH'),
    ]);

    expect(entry.operator.icaoCode).toBe('CFG');
  });

  it('answers nothing for no legs', () => {
    expect(groupLegsByAircraft([])).toEqual([]);
  });
});
