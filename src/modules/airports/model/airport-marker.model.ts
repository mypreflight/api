import { ApiProperty, PickType } from '@nestjs/swagger';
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
] as const) {
  @ApiProperty({
    description:
      'Whether the airport ground was imported, so its ground map draws taxiways, aprons and buildings and not only runways, terminals, stands and gates.',
    example: true,
  })
  hasGroundDetail!: boolean;
}
