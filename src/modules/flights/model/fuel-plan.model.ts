import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum FuelImpactKind {
  LevelMinus6000 = 'level_minus_6000',
  LevelMinus4000 = 'level_minus_4000',
  LevelMinus2000 = 'level_minus_2000',
  LevelPlus2000 = 'level_plus_2000',
  LevelPlus4000 = 'level_plus_4000',
  LevelPlus6000 = 'level_plus_6000',
  CostIndexHigher = 'cost_index_higher',
  CostIndexLower = 'cost_index_lower',
  ZeroFuelWeightPlus1000 = 'zero_fuel_weight_plus_1000',
  ZeroFuelWeightMinus1000 = 'zero_fuel_weight_minus_1000',
}

export type StepClimb = {
  ident: string;
  altitude: number;
};

export type AlternateLeg = {
  airportId: string;
  ordinal: number;
  distanceNm: number | null;
  airDistanceNm: number | null;
  cruiseAltitude: number | null;
  timeSeconds: number | null;
  burnKg: number | null;
  averageWindComponent: number | null;
};

export type FuelImpact = {
  kind: FuelImpactKind;
  timeSeconds: number | null;
  timeDifferenceSeconds: number | null;
  tripBurnKg: number | null;
  burnDifferenceKg: number | null;
  rampFuelKg: number | null;
  initialAltitude: number | null;
  costIndex: number | null;
};

export type FuelPlan = {
  costIndex: number | null;
  initialAltitude: number | null;
  stepClimbs: StepClimb[];
  averageWindComponent: number | null;
  routeDistanceNm: number | null;
  airDistanceNm: number | null;
  alternates: AlternateLeg[];
  impacts: FuelImpact[];
};

export class StepClimbResponse {
  @ApiProperty({
    description:
      'Fix where the flight climbs to this altitude. The first is the departure airport with the initial cruise altitude.',
    example: 'MALOT',
  })
  ident!: string;

  @ApiProperty({ description: 'Cruise altitude in feet', example: 37000 })
  altitude!: number;
}

export class AlternateLegResponse {
  @ApiProperty({
    description: 'Alternate airport the leg flies to from the destination',
    example: 'c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3',
  })
  airportId!: string;

  @ApiProperty({
    description:
      'Position of the alternate in the plan, from 1. The first is the planned alternate.',
    example: 1,
  })
  ordinal!: number;

  @ApiPropertyOptional({
    description: 'Ground distance of the leg in nautical miles',
    example: 187,
    nullable: true,
    type: Number,
  })
  distanceNm!: number | null;

  @ApiPropertyOptional({
    description: 'Air distance of the leg in nautical miles',
    example: 183,
    nullable: true,
    type: Number,
  })
  airDistanceNm!: number | null;

  @ApiPropertyOptional({
    description: 'Cruise altitude of the leg in feet',
    example: 30000,
    nullable: true,
    type: Number,
  })
  cruiseAltitude!: number | null;

  @ApiPropertyOptional({
    description: 'Time of the leg in seconds',
    example: 2010,
    nullable: true,
    type: Number,
  })
  timeSeconds!: number | null;

  @ApiPropertyOptional({
    description: 'Fuel the leg burns, in kilograms',
    example: 3546,
    nullable: true,
    type: Number,
  })
  burnKg!: number | null;

  @ApiPropertyOptional({
    description:
      'Average wind component of the leg in knots, positive for a tailwind and negative for a headwind',
    example: 10,
    nullable: true,
    type: Number,
  })
  averageWindComponent!: number | null;
}

export class FuelImpactResponse {
  @ApiProperty({
    description: 'Which change to the plan the figures are for',
    enum: FuelImpactKind,
    example: FuelImpactKind.LevelMinus2000,
  })
  kind!: FuelImpactKind;

  @ApiPropertyOptional({
    description: 'Time en route with the change, in seconds',
    example: 29647,
    nullable: true,
    type: Number,
  })
  timeSeconds!: number | null;

  @ApiPropertyOptional({
    description: 'Time en route against the plan, in seconds',
    example: -31,
    nullable: true,
    type: Number,
  })
  timeDifferenceSeconds!: number | null;

  @ApiPropertyOptional({
    description: 'Trip fuel with the change, in kilograms',
    example: 43027,
    nullable: true,
    type: Number,
  })
  tripBurnKg!: number | null;

  @ApiPropertyOptional({
    description: 'Trip fuel against the plan, in kilograms',
    example: 257,
    nullable: true,
    type: Number,
  })
  burnDifferenceKg!: number | null;

  @ApiPropertyOptional({
    description: 'Ramp fuel with the change, in kilograms',
    example: 51920,
    nullable: true,
    type: Number,
  })
  rampFuelKg!: number | null;

  @ApiPropertyOptional({
    description: 'Initial cruise altitude with the change, in feet',
    example: 34000,
    nullable: true,
    type: Number,
  })
  initialAltitude!: number | null;

  @ApiPropertyOptional({
    description: 'Cost index with the change',
    example: 30,
    nullable: true,
    type: Number,
  })
  costIndex!: number | null;
}

export class FuelPlanResponse {
  @ApiPropertyOptional({
    description: 'Cost index the plan was flown at',
    example: 30,
    nullable: true,
    type: Number,
  })
  costIndex!: number | null;

  @ApiPropertyOptional({
    description: 'Initial cruise altitude in feet',
    example: 36000,
    nullable: true,
    type: Number,
  })
  initialAltitude!: number | null;

  @ApiProperty({
    description:
      'Planned cruise altitudes in the order flown, the first at the departure airport. Empty when the plan names none.',
    type: [StepClimbResponse],
  })
  stepClimbs!: StepClimbResponse[];

  @ApiPropertyOptional({
    description:
      'Average wind component of the trip in knots, positive for a tailwind and negative for a headwind',
    example: -43,
    nullable: true,
    type: Number,
  })
  averageWindComponent!: number | null;

  @ApiPropertyOptional({
    description: 'Ground distance of the route in nautical miles',
    example: 3421,
    nullable: true,
    type: Number,
  })
  routeDistanceNm!: number | null;

  @ApiPropertyOptional({
    description: 'Air distance of the route in nautical miles',
    example: 3779,
    nullable: true,
    type: Number,
  })
  airDistanceNm!: number | null;

  @ApiProperty({
    description:
      'Legs from the destination to each alternate the plan names, in its order',
    type: [AlternateLegResponse],
  })
  alternates!: AlternateLegResponse[];

  @ApiProperty({
    description:
      'What a change of level, cost index or zero fuel weight would do to the trip. A change the plan could not compute is left out.',
    type: [FuelImpactResponse],
  })
  impacts!: FuelImpactResponse[];
}
