import { ApiProperty } from '@nestjs/swagger';
import {
  OsmApproachLightColor,
  OsmBuildingType,
  OsmConstructionType,
  OsmHoldingPointType,
  OsmNavaidType,
  OsmTaxiwayColor,
} from '../../../core/provider/osm/type/osm.types';
import { OsmPullProgress } from './osm-pull.model';

/** Longitude, then latitude, in decimal degrees: half the size of an object. */
export type GroundPosition = [longitude: number, latitude: number];

export enum GroundSection {
  Taxiways = 'taxiways',
  HoldingPoints = 'holdingPoints',
  StandLines = 'standLines',
  Aprons = 'aprons',
  Buildings = 'buildings',
  JetBridges = 'jetBridges',
  ControlTowers = 'controlTowers',
  ApproachLights = 'approachLights',
  Papis = 'papis',
  Windsocks = 'windsocks',
  Stopways = 'stopways',
  Navaids = 'navaids',
  Construction = 'construction',
}

const POSITION_SCHEMA = {
  type: 'array' as const,
  items: { type: 'number' as const },
  minItems: 2,
  maxItems: 2,
  description: 'Longitude, then latitude, in decimal degrees',
  example: [20.980773, 52.150106],
};

const TAXIWAY_COLORS: OsmTaxiwayColor[] = ['blue', 'orange', 'green'];

const HOLDING_POINT_TYPES: OsmHoldingPointType[] = [
  'runway',
  'ils',
  'intermediate',
];

const BUILDING_TYPES: OsmBuildingType[] = [
  'hangar',
  'cargo',
  'fire-station',
  'terminal',
  'other',
];

const APPROACH_LIGHT_COLORS: OsmApproachLightColor[] = ['white', 'red'];

const NAVAID_TYPES: OsmNavaidType[] = [
  'localizer',
  'glideslope',
  'vor',
  'vor-dme',
  'vortac',
];

const CONSTRUCTION_TYPES: OsmConstructionType[] = [
  'area',
  'building',
  'taxiway',
];

export class GroundElement {
  @ApiProperty({
    description: 'The OpenStreetMap element, the same after every read',
    example: 'way/4887042',
  })
  id!: string;
}

export class GroundPoint extends GroundElement {
  @ApiProperty({
    ...POSITION_SCHEMA,
    description: 'Where it stands: longitude, then latitude',
  })
  position!: GroundPosition;
}

export class GroundTaxiway extends GroundElement {
  @ApiProperty({
    description: 'Its letter. Null when OpenStreetMap names none.',
    example: 'A8',
    type: String,
    nullable: true,
  })
  name!: string | null;

  @ApiProperty({
    description: 'False for a disused taxiway',
    example: true,
  })
  inUse!: boolean;

  @ApiProperty({
    description: 'Whether aircraft taxi only in the direction it is drawn',
    example: false,
  })
  oneWay!: boolean;

  @ApiProperty({
    description:
      'Widest wingspan it takes, in meters. Null when no limit is mapped.',
    example: 36,
    type: Number,
    nullable: true,
  })
  maxWingspan!: number | null;

  @ApiProperty({
    description: 'Colour of its centreline, null for the usual yellow',
    example: 'blue',
    enum: TAXIWAY_COLORS,
    nullable: true,
  })
  color!: OsmTaxiwayColor | null;

  @ApiProperty({
    description: 'The line it is drawn along',
    type: 'array',
    items: POSITION_SCHEMA,
  })
  path!: GroundPosition[];
}

export class GroundHoldingPoint extends GroundPoint {
  @ApiProperty({
    description: 'What it holds aircraft short of',
    example: 'runway',
    enum: HOLDING_POINT_TYPES,
  })
  type!: OsmHoldingPointType;

  @ApiProperty({
    description: 'Its own name. Null when OpenStreetMap names none.',
    example: 'A1',
    type: String,
    nullable: true,
  })
  name!: string | null;

  @ApiProperty({
    description: 'The taxiway it stands on, null when that has no letter',
    example: 'A',
    type: String,
    nullable: true,
  })
  taxiway!: string | null;

  @ApiProperty({
    description: 'Direction aircraft pass it in, in degrees true',
    example: 18.3,
  })
  bearing!: number;
}

export class GroundStandLine extends GroundElement {
  @ApiProperty({
    description: 'The stand it leads to. Null when OpenStreetMap names none.',
    example: '105',
    type: String,
    nullable: true,
  })
  name!: string | null;

  @ApiProperty({
    description: 'The line it is drawn along',
    type: 'array',
    items: POSITION_SCHEMA,
  })
  path!: GroundPosition[];
}

export class GroundApron extends GroundElement {
  @ApiProperty({
    description: 'Its name. Null when OpenStreetMap names none.',
    example: 'Apron 5B',
    type: String,
    nullable: true,
  })
  name!: string | null;

  @ApiProperty({
    description: 'Whether aircraft are de-iced on it',
    example: false,
  })
  isDeicingPad!: boolean;

  @ApiProperty({
    description: 'Its outlines, one for each separate part',
    type: 'array',
    items: { type: 'array', items: POSITION_SCHEMA },
  })
  outlines!: GroundPosition[][];
}

export class GroundBuilding extends GroundElement {
  @ApiProperty({
    description: 'Its name. Null when OpenStreetMap names none.',
    example: 'Hangar 3',
    type: String,
    nullable: true,
  })
  name!: string | null;

  @ApiProperty({
    description: 'What the building is',
    example: 'hangar',
    enum: BUILDING_TYPES,
  })
  type!: OsmBuildingType;

  @ApiProperty({
    description: 'Its outlines, one for each separate part',
    type: 'array',
    items: { type: 'array', items: POSITION_SCHEMA },
  })
  outlines!: GroundPosition[][];
}

export class GroundJetBridge extends GroundElement {
  @ApiProperty({
    description: 'False for the fixed part of a jet bridge',
    example: true,
  })
  isMovable!: boolean;

  @ApiProperty({
    description: 'The line it is drawn along',
    type: 'array',
    items: POSITION_SCHEMA,
  })
  path!: GroundPosition[];
}

export class GroundControlTower extends GroundPoint {
  @ApiProperty({
    description: 'Its name. Null when OpenStreetMap names none.',
    example: 'Tower',
    type: String,
    nullable: true,
  })
  name!: string | null;
}

export class GroundApproachLight extends GroundPoint {
  @ApiProperty({
    description: 'Its colour',
    example: 'white',
    enum: APPROACH_LIGHT_COLORS,
  })
  color!: OsmApproachLightColor;
}

export class GroundPapi extends GroundPoint {
  @ApiProperty({
    description: 'Designator of the direction it serves',
    example: '11',
  })
  runway!: string;
}

export class GroundStopway extends GroundElement {
  @ApiProperty({
    description:
      'Designator of the direction that rolls onto it, null when that direction is not in use',
    example: '29',
    type: String,
    nullable: true,
  })
  runway!: string | null;

  @ApiProperty({
    description:
      'Its width in meters, null when OpenStreetMap has none for it or its runway',
    example: 50,
    nullable: true,
    type: Number,
  })
  width!: number | null;

  @ApiProperty({
    description: 'The line it is drawn along',
    type: 'array',
    items: POSITION_SCHEMA,
  })
  path!: GroundPosition[];
}

export class GroundNavaid extends GroundPoint {
  @ApiProperty({
    description: 'What the antenna is',
    example: 'localizer',
    enum: NAVAID_TYPES,
  })
  type!: OsmNavaidType;

  @ApiProperty({
    description: 'Its name. Null when OpenStreetMap names none.',
    example: 'OKC',
    type: String,
    nullable: true,
  })
  name!: string | null;

  @ApiProperty({
    description: 'Its identifier, null when not mapped',
    example: 'WA',
    type: String,
    nullable: true,
  })
  code!: string | null;

  @ApiProperty({
    description:
      'Its frequency as OpenStreetMap writes it, null when not mapped',
    example: '113.45 MHz',
    type: String,
    nullable: true,
  })
  frequency!: string | null;

  @ApiProperty({
    description:
      'Designator of the direction an ILS antenna serves, null for a VOR',
    example: '33',
    type: String,
    nullable: true,
  })
  runway!: string | null;
}

export class GroundConstruction extends GroundElement {
  @ApiProperty({
    description: 'What is being built',
    example: 'area',
    enum: CONSTRUCTION_TYPES,
  })
  type!: OsmConstructionType;

  @ApiProperty({
    description: 'Its name. Null when OpenStreetMap names none.',
    example: 'New control tower',
    type: String,
    nullable: true,
  })
  name!: string | null;

  @ApiProperty({
    description: 'Its outlines, or the lines of a taxiway',
    type: 'array',
    items: { type: 'array', items: POSITION_SCHEMA },
  })
  paths!: GroundPosition[][];
}

/**
 * What OpenStreetMap holds on an airport's ground beyond the runways, terminals,
 * stands and gates, which keep their own tables.
 */
export class GroundDetail {
  @ApiProperty({ type: [GroundTaxiway] })
  taxiways!: GroundTaxiway[];

  @ApiProperty({ type: [GroundHoldingPoint] })
  holdingPoints!: GroundHoldingPoint[];

  @ApiProperty({ type: [GroundStandLine] })
  standLines!: GroundStandLine[];

  @ApiProperty({ type: [GroundApron] })
  aprons!: GroundApron[];

  @ApiProperty({ type: [GroundBuilding] })
  buildings!: GroundBuilding[];

  @ApiProperty({ type: [GroundJetBridge] })
  jetBridges!: GroundJetBridge[];

  @ApiProperty({ type: [GroundControlTower] })
  controlTowers!: GroundControlTower[];

  @ApiProperty({ type: [GroundApproachLight] })
  approachLights!: GroundApproachLight[];

  @ApiProperty({ type: [GroundPapi] })
  papis!: GroundPapi[];

  @ApiProperty({ type: [GroundPoint] })
  windsocks!: GroundPoint[];

  @ApiProperty({ type: [GroundStopway] })
  stopways!: GroundStopway[];

  @ApiProperty({ type: [GroundNavaid] })
  navaids!: GroundNavaid[];

  @ApiProperty({ type: [GroundConstruction] })
  construction!: GroundConstruction[];
}

export const EMPTY_GROUND_DETAIL: GroundDetail = {
  taxiways: [],
  holdingPoints: [],
  standLines: [],
  aprons: [],
  buildings: [],
  jetBridges: [],
  controlTowers: [],
  approachLights: [],
  papis: [],
  windsocks: [],
  stopways: [],
  navaids: [],
  construction: [],
};

export interface StoredGroundDetail {
  detail: GroundDetail;
  pulledAt: Date;
}

export class GroundDetailCounts {
  @ApiProperty({ description: 'Taxiways', example: 136 })
  taxiways!: number;

  @ApiProperty({
    description: 'Holding points: runway, ILS and intermediate',
    example: 67,
  })
  holdingPoints!: number;

  @ApiProperty({ description: 'Lead-in lines of stands', example: 148 })
  standLines!: number;

  @ApiProperty({
    description: 'Aprons, de-icing pads included',
    example: 17,
  })
  aprons!: number;

  @ApiProperty({
    description: 'Buildings other than terminals',
    example: 111,
  })
  buildings!: number;

  @ApiProperty({ description: 'Jet bridges', example: 0 })
  jetBridges!: number;

  @ApiProperty({ description: 'Control towers', example: 1 })
  controlTowers!: number;

  @ApiProperty({ description: 'Approach lights', example: 53 })
  approachLights!: number;

  @ApiProperty({ description: 'PAPIs', example: 4 })
  papis!: number;

  @ApiProperty({ description: 'Windsocks', example: 1 })
  windsocks!: number;

  @ApiProperty({ description: 'Stopways', example: 1 })
  stopways!: number;

  @ApiProperty({ description: 'ILS antennas and VORs', example: 5 })
  navaids!: number;

  @ApiProperty({ description: 'Construction sites', example: 1 })
  construction!: number;
}

export class GroundDetailSummary {
  @ApiProperty({
    description: 'When the stored detail was read from OpenStreetMap',
    example: '2026-12-22T10:30:00.000Z',
    type: String,
    format: 'date-time',
  })
  pulledAt!: Date;

  @ApiProperty({
    description: 'How many elements of each kind are stored',
    type: GroundDetailCounts,
  })
  counts!: GroundDetailCounts;
}

export class GroundDetailPullState extends OsmPullProgress {
  @ApiProperty({
    description:
      'What is stored for the airport now. Null while nothing has been imported. A read that fails leaves what was stored before it.',
    type: GroundDetailSummary,
    nullable: true,
  })
  stored!: GroundDetailSummary | null;
}
