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

/** `id` is the OpenStreetMap element, `way/4887042`, the same after every pull. */
export interface GroundElement {
  id: string;
}

export interface GroundPoint extends GroundElement {
  position: GroundPosition;
}

export interface Taxiway extends GroundElement {
  name: string | null;
  inUse: boolean;
  oneWay: boolean;
  maxWingspan: number | null;
  color: OsmTaxiwayColor | null;
  path: GroundPosition[];
}

export interface HoldingPoint extends GroundPoint {
  type: OsmHoldingPointType;
  name: string | null;
  taxiway: string | null;
  bearing: number;
}

export interface StandLine extends GroundElement {
  name: string | null;
  path: GroundPosition[];
}

export interface Apron extends GroundElement {
  name: string | null;
  isDeicingPad: boolean;
  outlines: GroundPosition[][];
}

export interface Building extends GroundElement {
  name: string | null;
  type: OsmBuildingType;
  outlines: GroundPosition[][];
}

export interface JetBridge extends GroundElement {
  isMovable: boolean;
  path: GroundPosition[];
}

export interface ControlTower extends GroundPoint {
  name: string | null;
}

export interface ApproachLight extends GroundPoint {
  color: OsmApproachLightColor;
}

/** `runway` is the designator of the direction it serves, here and below. */
export interface Papi extends GroundPoint {
  runway: string;
}

export interface Stopway extends GroundElement {
  runway: string | null;
  width: number;
  path: GroundPosition[];
}

export interface Navaid extends GroundPoint {
  type: OsmNavaidType;
  name: string | null;
  code: string | null;
  frequency: string | null;
  runway: string | null;
}

export interface Construction extends GroundElement {
  type: OsmConstructionType;
  name: string | null;
  paths: GroundPosition[][];
}

/**
 * What OpenStreetMap holds on an airport's ground beyond the runways, terminals,
 * stands and gates, which keep their own tables.
 */
export interface GroundDetail {
  taxiways: Taxiway[];
  holdingPoints: HoldingPoint[];
  standLines: StandLine[];
  aprons: Apron[];
  buildings: Building[];
  jetBridges: JetBridge[];
  controlTowers: ControlTower[];
  approachLights: ApproachLight[];
  papis: Papi[];
  windsocks: GroundPoint[];
  stopways: Stopway[];
  navaids: Navaid[];
  construction: Construction[];
}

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
