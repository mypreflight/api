import { ApiProperty } from '@nestjs/swagger';

export class SimbriefSettings {
  @ApiProperty({
    description:
      'Whether importing a SimBrief plan with more passengers than the cabin layout of its aircraft has seats is refused. Off unless the pilot turns it on: while it is off, such a plan is imported only once the pilot accepts it, with the passengers capped at the seats and the weights as planned',
    example: false,
  })
  refusePlansAboveSeatCapacity!: boolean;
}
