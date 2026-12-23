export type OsmErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'METHOD_NOT_ALLOWED'
  | 'AERODROME_NOT_FOUND'
  | 'OVERPASS_UNAVAILABLE'
  | 'RESULT_TOO_LARGE'
  | 'INTERNAL_ERROR';

export const OSM_GROUND_SECTIONS = [
  'taxiways',
  'holdingPoints',
  'standLines',
  'aprons',
  'buildings',
  'jetBridges',
  'controlTowers',
  'approachLights',
  'papis',
  'windsocks',
  'stopways',
  'navaids',
  'construction',
] as const;

export type OsmGroundSection = (typeof OSM_GROUND_SECTIONS)[number];

export type OsmSection =
  | 'location'
  | 'shape'
  | 'runways'
  | 'terminals'
  | 'parkingPositions'
  | 'gates'
  | OsmGroundSection;

export type OsmSurfaceType =
  | 'asphalt'
  | 'concrete'
  | 'grass'
  | 'gravel'
  | 'unknown';

export type OsmLightingType = 'HIRL' | 'MIRL' | 'LIRL' | 'ALS' | 'unknown';

export type OsmYesNo = 'yes' | 'no';

export type OsmStairs =
  | 'no'
  | 'with-bus-transport'
  | 'with-passenger-walking'
  | 'with-bus-or-passenger-walking';

export type OsmDeicing = 'no' | 'possible' | 'recommended' | 'mandatory';

export type OsmGroundSupply = 'no' | 'bridge' | 'standalone' | 'both';

export type OsmParkingPositionType =
  | 'angled'
  | 'straight-in'
  | 'angled-taxi-through'
  | 'straight-in-taxi-through';

export type OsmParkingSpotType = 'passenger' | 'cargo' | 'other';

export type OsmParkingAssistance =
  | 'none'
  | 'vdgs'
  | 'marshaller'
  | 'vdgs-or-marshaller';

export type OsmParkingLocation = 'remote' | 'gate';

export type OsmGateCategory =
  | 'schengen'
  | 'non-schengen'
  | 'domestic'
  | 'international';

export type OsmFuelingOption = 'none' | 'truck' | 'hydrant';

export type OsmTaxiwayColor = 'blue' | 'orange' | 'green';

export type OsmHoldingPointType = 'runway' | 'ils' | 'intermediate';

export type OsmBuildingType =
  | 'hangar'
  | 'cargo'
  | 'fire-station'
  | 'terminal'
  | 'other';

export type OsmApproachLightColor = 'white' | 'red';

export type OsmNavaidType =
  | 'localizer'
  | 'glideslope'
  | 'vor'
  | 'vor-dme'
  | 'vortac';

export type OsmConstructionType = 'area' | 'building' | 'taxiway';

export interface OsmCoordinates {
  longitude: number;
  latitude: number;
}

export interface OsmDisplacedThreshold {
  length: number;
  runwayStart: OsmCoordinates;
}

export interface OsmRunway {
  designator: string;
  length: number;
  isLengthMeasured?: boolean;
  width?: number;
  magneticHeading: number;
  trueHeading: number;
  elevation?: number;
  surfaceType: OsmSurfaceType;
  lightingType: OsmLightingType;
  coordinates: OsmCoordinates;
  displacedThreshold?: OsmDisplacedThreshold;
}

export interface OsmTerminal {
  shortName: string;
  fullName: string;
  averageTaxiTime: number;
  operatorCodes: string[];
  text?: string;
  shape?: OsmCoordinates[];
}

export interface OsmParkingPosition {
  name: string;
  terminal: string;
  bridge: OsmYesNo;
  stairs: OsmStairs;
  deicing: OsmDeicing;
  gpu: OsmGroundSupply;
  pca: OsmGroundSupply;
  type: OsmParkingPositionType;
  spotType: OsmParkingSpotType;
  assistance: OsmParkingAssistance;
  location: OsmParkingLocation;
  noiseSensitivity: OsmYesNo;
  fuelingOptions: OsmFuelingOption;
  coordinates: OsmCoordinates;
}

export interface OsmGate {
  name: string;
  category: OsmGateCategory;
  terminal: string;
  parkingPosition: string | null;
  coordinates: OsmCoordinates;
}

export interface OsmMappedElement {
  id: string;
}

export interface OsmMappedPoint extends OsmMappedElement {
  coordinates: OsmCoordinates;
}

export interface OsmTaxiway extends OsmMappedElement {
  name: string | null;
  inUse: boolean;
  oneWay: boolean;
  maxWingspan: number | null;
  color: OsmTaxiwayColor | null;
  path: OsmCoordinates[];
}

export interface OsmHoldingPoint extends OsmMappedPoint {
  type: OsmHoldingPointType;
  name: string | null;
  taxiway: string | null;
  bearing: number;
}

export interface OsmStandLine extends OsmMappedElement {
  name: string | null;
  path: OsmCoordinates[];
}

export interface OsmApron extends OsmMappedElement {
  name: string | null;
  isDeicingPad: boolean;
  outlines: OsmCoordinates[][];
}

export interface OsmBuilding extends OsmMappedElement {
  name: string | null;
  type: OsmBuildingType;
  outlines: OsmCoordinates[][];
}

export interface OsmJetBridge extends OsmMappedElement {
  isMovable: boolean;
  path: OsmCoordinates[];
}

export interface OsmControlTower extends OsmMappedPoint {
  name: string | null;
}

export interface OsmApproachLight extends OsmMappedPoint {
  color: OsmApproachLightColor;
}

export interface OsmPapi extends OsmMappedPoint {
  runway: string;
}

export type OsmWindsock = OsmMappedPoint;

export interface OsmStopway extends OsmMappedElement {
  runway: string | null;
  width: number | null;
  path: OsmCoordinates[];
}

export interface OsmNavaid extends OsmMappedPoint {
  type: OsmNavaidType;
  name: string | null;
  code: string | null;
  frequency: string | null;
  runway: string | null;
}

export interface OsmConstruction extends OsmMappedElement {
  type: OsmConstructionType;
  name: string | null;
  paths: OsmCoordinates[][];
}

export interface OsmAirportGround {
  readerVersion?: string;
  taxiways: OsmTaxiway[];
  holdingPoints: OsmHoldingPoint[];
  standLines: OsmStandLine[];
  aprons: OsmApron[];
  buildings: OsmBuilding[];
  jetBridges: OsmJetBridge[];
  controlTowers: OsmControlTower[];
  approachLights: OsmApproachLight[];
  papis: OsmPapi[];
  windsocks: OsmWindsock[];
  stopways: OsmStopway[];
  navaids: OsmNavaid[];
  construction: OsmConstruction[];
}

export interface OsmAirportData {
  icaoCode: string;
  name: string | null;
  source: string;
  readerVersion?: string;
  location?: OsmCoordinates;
  shape?: OsmCoordinates[];
  runways: OsmRunway[];
  terminals: OsmTerminal[];
  parkingPositions: OsmParkingPosition[];
  gates: OsmGate[];
}

export interface OsmAirportResponse {
  airport: OsmAirportData;
}

export interface OsmAirportGroundResponse {
  airport: OsmAirportGround;
}

export interface OsmErrorBody {
  error: {
    code: OsmErrorCode;
    message: string;
    status: number;
  };
}
