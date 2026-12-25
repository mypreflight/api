import { PickType } from '@nestjs/swagger';
import { Airport } from './airport.model';

export class AirportMarker extends PickType(Airport, [
  'id',
  'icaoCode',
  'iataCode',
  'name',
  'city',
  'country',
  'timezone',
  'location',
  'dataQuality',
  'aerodromeType',
  'annualPassengers',
] as const) {}
