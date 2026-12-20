import { AdsbLatestPosition } from '../../../../core/provider/adsb/type/adsb.types';
import { FlightServiceType, FlightStatus } from '../flight.model';
import { LiveFlightCandidate } from '../live-flight.model';
import { toLiveFlights } from './live-flight.mapper';

const NOW = new Date('2026-12-18T12:10:00.000Z');

function candidate(
  flightNumber: string,
  callsign: string,
): LiveFlightCandidate {
  return {
    id: `id-${flightNumber}`,
    flightNumber,
    callsign,
    status: FlightStatus.InCruise,
    serviceType: FlightServiceType.Passenger,
    operator: { icaoCode: 'DLH', iataCode: 'LH', shortName: 'Lufthansa' },
    registration: 'D-ABYA',
    departure: 'EDDF',
    destination: 'KJFK',
  };
}

function position(
  callsign: string,
  receivedAt: string,
  latitude = 52,
  longitude = -20,
): AdsbLatestPosition {
  return {
    callsign,
    date: new Date('2026-12-18T12:09:50.000Z'),
    receivedAt: new Date(receivedAt),
    latitude,
    longitude,
    altitude: 36000,
    groundSpeed: 488,
    track: 287,
    verticalRate: 0,
    isOnGround: false,
  };
}

describe('toLiveFlights', () => {
  it("puts each flight at its callsign's latest report, aged by the receiver's clock, without the callsign", () => {
    const flights = toLiveFlights(
      [candidate('LH400', 'DLH400')],
      [position('DLH400', '2026-12-18T12:09:48.400Z')],
      NOW,
    );

    expect(flights).toEqual([
      {
        id: 'id-LH400',
        flightNumber: 'LH400',
        status: FlightStatus.InCruise,
        serviceType: FlightServiceType.Passenger,
        operator: { icaoCode: 'DLH', iataCode: 'LH', shortName: 'Lufthansa' },
        registration: 'D-ABYA',
        departure: 'EDDF',
        destination: 'KJFK',
        position: {
          ageSeconds: 12,
          latitude: 52,
          longitude: -20,
          altitude: 36000,
          groundSpeed: 488,
          track: 287,
          isOnGround: false,
        },
      },
    ]);
  });

  it('leaves out a flight the receiver has not heard, or heard too long ago', () => {
    const flights = toLiveFlights(
      [candidate('LH400', 'DLH400'), candidate('LH401', 'DLH401')],
      [position('DLH401', '2026-12-18T11:59:59.000Z')],
      NOW,
    );

    expect(flights).toEqual([]);
  });

  it('leaves out a flight heard only at 0°/0°', () => {
    const flights = toLiveFlights(
      [candidate('LH400', 'DLH400')],
      [position('DLH400', '2026-12-18T12:09:58.000Z', 0, 0)],
      NOW,
    );

    expect(flights).toEqual([]);
  });

  it('matches callsigns whatever their spacing and case, and ignores callsigns without a public flight', () => {
    const flights = toLiveFlights(
      [candidate('LH400', 'DLH400')],
      [
        position('dlh 400', '2026-12-18T12:09:58.000Z'),
        position('BAW117', '2026-12-18T12:09:58.000Z'),
      ],
      NOW,
    );

    expect(flights.map((flight) => flight.flightNumber)).toEqual(['LH400']);
  });

  it('never answers a negative age when the clocks disagree', () => {
    const [flight] = toLiveFlights(
      [candidate('LH400', 'DLH400')],
      [position('DLH400', '2026-12-18T12:10:03.000Z')],
      NOW,
    );

    expect(flight.position.ageSeconds).toBe(0);
  });
});
