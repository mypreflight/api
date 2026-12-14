import { ApiProperty } from '@nestjs/swagger';
import { CabinDeckName } from '../../cabin-layouts/model/layout-version.model';

export enum PassengerStatus {
  Boarded = 'boarded',
  NoShow = 'no_show',
}

export enum PassengerSpecialService {
  Infant = 'INFT',
  WheelchairRamp = 'WCHR',
  WheelchairSteps = 'WCHS',
  WheelchairCabin = 'WCHC',
  WheelchairDryBattery = 'WCBD',
  WheelchairWetBattery = 'WCBW',
  WheelchairLithiumBattery = 'WCLB',
  Stretcher = 'STCR',
  MedicalCase = 'MEDA',
  UnaccompaniedMinor = 'UMNR',
  Blind = 'BLND',
  Deaf = 'DEAF',
  MeetAndAssist = 'MAAS',
  PetInCabin = 'PETC',
  DeporteeEscorted = 'DEPA',
  DeporteeUnescorted = 'DEPU',
  Inadmissible = 'INAD',
}

export class ManifestPassenger {
  @ApiProperty({ description: 'Seat the passenger occupies', example: '12A' })
  designator!: string;

  @ApiProperty({
    description: 'Deck the seat is on',
    enum: ['main', 'upper'],
    example: 'main',
  })
  deck!: CabinDeckName;

  @ApiProperty({
    description: 'Commercial cabin of the occupied seat',
    example: 'economy',
  })
  cabin!: string;

  @ApiProperty({ example: 'Willem de Vries' })
  name!: string;

  @ApiProperty({ description: 'Booking reference', example: 'K7QP2M' })
  pnr!: string;

  @ApiProperty({ enum: PassengerStatus, example: PassengerStatus.Boarded })
  status!: PassengerStatus;

  @ApiProperty({
    description:
      'IATA special service request the passenger travels with; null when they need none',
    enum: PassengerSpecialService,
    example: PassengerSpecialService.WheelchairRamp,
    nullable: true,
  })
  ssr!: PassengerSpecialService | null;
}

export class FlightManifest {
  @ApiProperty({ example: 'c0e83544-cefd-41c8-9c60-aadfaaf08590' })
  flightId!: string;

  @ApiProperty({
    description: 'Cabin layout the flight was seated against',
    example: 'kl-738',
  })
  cabinLayout!: string;

  @ApiProperty({
    description:
      'Revision of that layout pinned when the manifest was drawn; later revisions never move it',
    example: 1,
  })
  cabinLayoutRevision!: number;

  @ApiProperty({
    description:
      'When operations last drew the manifest again after the pilot had checked in, so its names, seats and special requests may differ from those the pilot was first given; null when it was drawn before check-in',
    example: '2026-12-14T09:42:00.000Z',
    type: Date,
    nullable: true,
  })
  regeneratedAt!: Date | null;

  @ApiProperty({
    description:
      'Which draw of the passenger manifest this is: 1 for the first, and one more each time operations change the preliminary loadsheet and it is drawn again',
    example: 1,
  })
  revision!: number;

  @ApiProperty({
    description:
      'Passengers the manifest reports, counting only those matching the status filter when one is given',
    example: 150,
  })
  passengerCount!: number;

  @ApiProperty({
    description:
      'Reported passengers per commercial cabin, on the same filtered basis as `passengerCount`',
    example: { business: 24, economy: 126 },
    type: 'object',
    additionalProperties: { type: 'number' },
  })
  passengersByCabin!: Record<string, number>;

  @ApiProperty({ type: ManifestPassenger, isArray: true })
  passengers!: ManifestPassenger[];
}
