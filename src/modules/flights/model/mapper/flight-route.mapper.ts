import {
  AirportType,
  AirportWithType,
} from '../../../airports/model/airport.model';
import { FlightRoute } from '../flight.model';

export function resolveFlightRoute(airports: AirportWithType[]): FlightRoute {
  return {
    departure: airports.find(
      (airport) => airport.type === AirportType.Departure,
    ) as AirportWithType,
    destination: airports.find(
      (airport) => airport.type === AirportType.Destination,
    ) as AirportWithType,
  };
}
