import { ApiProperty } from '@nestjs/swagger';
import { ClosureExtent, ClosureFacility } from './closure.model';

export enum NotamFactKind {
  Closure = 'closure',
  Surface = 'surface',
  Distances = 'distances',
  Navaid = 'navaid',
  Lighting = 'lighting',
  Marking = 'marking',
  Service = 'service',
  Frequency = 'frequency',
  Procedure = 'procedure',
  Obstacle = 'obstacle',
  Activity = 'activity',
  Wildlife = 'wildlife',
  Rescue = 'rescue',
  Works = 'works',
  Hours = 'hours',
  Permission = 'permission',
  Rename = 'rename',
  Publication = 'publication',
}

export enum OutageStatus {
  Unserviceable = 'unserviceable',
  OnTest = 'on_test',
  Withdrawn = 'withdrawn',
  /** Works, but not as published: downgraded, restricted, not standard. */
  Limited = 'limited',
}

export enum NavaidSystem {
  Ils = 'ils',
  Localizer = 'localizer',
  GlidePath = 'glide_path',
  IlsDme = 'ils_dme',
  InnerMarker = 'inner_marker',
  MiddleMarker = 'middle_marker',
  OuterMarker = 'outer_marker',
  Vor = 'vor',
  VorDme = 'vor_dme',
  Dme = 'dme',
  Ndb = 'ndb',
  Tacan = 'tacan',
  Gbas = 'gbas',
}

export enum LightSystem {
  Papi = 'papi',
  Approach = 'approach',
  EndIdentifier = 'end_identifier',
  CentreLine = 'centre_line',
  TouchdownZone = 'touchdown_zone',
  Threshold = 'threshold',
  Edge = 'edge',
  RunwayEnd = 'runway_end',
  StopBar = 'stop_bar',
  Guard = 'guard',
  LeadOff = 'lead_off',
  HoldShort = 'hold_short',
  Beacon = 'beacon',
  Other = 'other',
}

export enum MarkingType {
  Marking = 'marking',
  Sign = 'sign',
}

export enum AirportService {
  Rvr = 'rvr',
  Radar = 'radar',
  Atis = 'atis',
  Datalink = 'datalink',
  Wind = 'wind',
  Weather = 'weather',
  StandGuidance = 'stand_guidance',
  Deicing = 'deicing',
  Fuel = 'fuel',
  ArrestingGear = 'arresting_gear',
}

export enum ProcedureEffect {
  Unavailable = 'unavailable',
  /** Usable only by some, or without some of its minima. */
  Limited = 'limited',
  Changed = 'changed',
}

export enum ActivityType {
  Drones = 'drones',
  Fireworks = 'fireworks',
  Laser = 'laser',
  Lights = 'lights',
  Balloons = 'balloons',
  Blasting = 'blasting',
  Parachutes = 'parachutes',
  Aerobatics = 'aerobatics',
  Gliders = 'gliders',
  FlightCheck = 'flight_check',
  RestrictedArea = 'restricted_area',
}

export enum DistanceUnit {
  Feet = 'ft',
  Metres = 'm',
}

export class NotamPosition {
  @ApiProperty({ description: 'Decimal degrees' })
  latitude!: number;

  @ApiProperty({ description: 'Decimal degrees' })
  longitude!: number;
}

export class ProcedureMinimum {
  @ApiProperty({ description: 'Line of minima, as the chart names it' })
  line!: string;

  @ApiProperty({ description: 'Decision or minimum descent altitude' })
  altitudeFt!: number;

  @ApiProperty({ description: 'The same above the threshold or the airport' })
  heightFt!: number;
}

/** What is closed on the ground, whichever of a NOTAM and an ATIS says so. */
export class GroundClosure {
  @ApiProperty({
    enum: ClosureFacility,
    enumName: 'ClosureFacility',
    description: 'What is closed',
  })
  facility!: ClosureFacility;

  @ApiProperty({ description: 'Name of what is closed, such as 04L or P' })
  name!: string;

  @ApiProperty({
    enum: ClosureExtent,
    enumName: 'ClosureExtent',
    description: 'Whether all of it is closed',
  })
  extent!: ClosureExtent;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Where the closed stretch begins, a taxiway or runway',
  })
  from!: string | null;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Where the closed stretch ends',
  })
  to!: string | null;

  @ApiProperty({ description: 'Whether it is closed to some traffic only' })
  isLimited!: boolean;

  @ApiProperty({
    type: Number,
    nullable: true,
    description:
      'Widest wings that may still use it, in metres; null when it is not about wings',
  })
  maxWingspan!: number | null;
}

export class AtisClosure extends GroundClosure {
  @ApiProperty({
    type: String,
    nullable: true,
    description:
      'The words of the ATIS that close it, as published; null when no single sentence says so on its own',
    example: 'Taxiway Tango is out of service',
  })
  text!: string | null;
}

export class ClosureFact extends GroundClosure {
  @ApiProperty({ enum: [NotamFactKind.Closure] })
  kind!: NotamFactKind.Closure;
}

export class SurfaceFact {
  @ApiProperty({ enum: [NotamFactKind.Surface] })
  kind!: NotamFactKind.Surface;

  @ApiProperty({
    enum: ClosureFacility,
    enumName: 'ClosureFacility',
    description: 'What it is about on the ground',
  })
  facility!: ClosureFacility;

  @ApiProperty({
    type: String,
    isArray: true,
    description:
      'Its names; empty when all of them are meant, or none is named',
  })
  names!: string[];

  @ApiProperty({
    type: Number,
    isArray: true,
    nullable: true,
    description: 'Runway condition codes of its three thirds, 0 to 6',
  })
  codes!: number[] | null;

  @ApiProperty({ description: 'Contaminants, as reported' })
  condition!: string;

  @ApiProperty({
    type: String,
    format: 'date-time',
    nullable: true,
    description: 'When it was observed',
  })
  observedAt!: string | null;
}

export class DistancesFact {
  @ApiProperty({ enum: [NotamFactKind.Distances] })
  kind!: NotamFactKind.Distances;

  @ApiProperty({ type: String, isArray: true, description: 'Runway ends' })
  runways!: string[];

  @ApiProperty({
    type: String,
    nullable: true,
    description:
      'Intersection the distances count from; null for the full length',
  })
  from!: string | null;

  @ApiProperty({
    enum: DistanceUnit,
    enumName: 'NotamDistanceUnit',
    description: 'Unit of every distance',
  })
  unit!: DistanceUnit;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Take-off run available',
  })
  tora!: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Take-off distance available',
  })
  toda!: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Accelerate-stop distance available',
  })
  asda!: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Landing distance available',
  })
  lda!: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'How far the threshold is displaced',
  })
  displacedThreshold!: number | null;
}

export class NavaidFact {
  @ApiProperty({ enum: [NotamFactKind.Navaid] })
  kind!: NotamFactKind.Navaid;

  @ApiProperty({
    enum: NavaidSystem,
    enumName: 'NotamNavaidSystem',
    description: 'Kind of navigation aid',
  })
  system!: NavaidSystem;

  @ApiProperty({ type: String, nullable: true, description: 'Its identifier' })
  ident!: string | null;

  @ApiProperty({
    type: String,
    isArray: true,
    description: 'Runway ends it serves',
  })
  runways!: string[];

  @ApiProperty({
    enum: OutageStatus,
    enumName: 'NotamOutageStatus',
    description: 'What is wrong with it',
  })
  status!: OutageStatus;
}

export class LightingFact {
  @ApiProperty({ enum: [NotamFactKind.Lighting] })
  kind!: NotamFactKind.Lighting;

  @ApiProperty({
    enum: ClosureFacility,
    enumName: 'ClosureFacility',
    description: 'What it is about on the ground',
  })
  facility!: ClosureFacility;

  @ApiProperty({
    type: String,
    isArray: true,
    description:
      'Its names; empty when all of them are meant, or none is named',
  })
  names!: string[];

  @ApiProperty({
    enum: LightSystem,
    enumName: 'NotamLightSystem',
    description: 'Kind of lights',
  })
  light!: LightSystem;

  @ApiProperty({
    enum: OutageStatus,
    enumName: 'NotamOutageStatus',
    description: 'What is wrong with them',
  })
  status!: OutageStatus;
}

export class MarkingFact {
  @ApiProperty({ enum: [NotamFactKind.Marking] })
  kind!: NotamFactKind.Marking;

  @ApiProperty({
    enum: ClosureFacility,
    enumName: 'ClosureFacility',
    description: 'What it is about on the ground',
  })
  facility!: ClosureFacility;

  @ApiProperty({
    type: String,
    isArray: true,
    description:
      'Its names; empty when all of them are meant, or none is named',
  })
  names!: string[];

  @ApiProperty({
    enum: MarkingType,
    enumName: 'NotamMarkingType',
    description: 'Whether paint or a sign is missing or wrong',
  })
  type!: MarkingType;
}

export class ServiceFact {
  @ApiProperty({ enum: [NotamFactKind.Service] })
  kind!: NotamFactKind.Service;

  @ApiProperty({
    enum: AirportService,
    enumName: 'NotamAirportService',
    description: 'Service',
  })
  service!: AirportService;

  @ApiProperty({
    type: String,
    isArray: true,
    description: 'Runway ends it serves, when named',
  })
  runways!: string[];

  @ApiProperty({
    enum: OutageStatus,
    enumName: 'NotamOutageStatus',
    description: 'What is wrong with it',
  })
  status!: OutageStatus;
}

export class FrequencyFact {
  @ApiProperty({ enum: [NotamFactKind.Frequency] })
  kind!: NotamFactKind.Frequency;

  @ApiProperty({
    type: String,
    isArray: true,
    description:
      'Out of use, or used until now; empty when only the new one is named',
  })
  frequencies!: string[];

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'What to use instead',
  })
  replacement!: string | null;
}

export class ProcedureFact {
  @ApiProperty({ enum: [NotamFactKind.Procedure] })
  kind!: NotamFactKind.Procedure;

  @ApiProperty({
    type: String,
    isArray: true,
    description: 'Names of the procedures; empty when none is named',
  })
  procedures!: string[];

  @ApiProperty({
    type: String,
    isArray: true,
    description: 'Runway ends they serve',
  })
  runways!: string[];

  @ApiProperty({
    enum: ProcedureEffect,
    enumName: 'NotamProcedureEffect',
    description: 'Whether they are unavailable, limited or changed',
  })
  effect!: ProcedureEffect;

  @ApiProperty({
    type: ProcedureMinimum,
    isArray: true,
    description: 'New minima, where the NOTAM states them',
  })
  minima!: ProcedureMinimum[];
}

export class ObstacleFact {
  @ApiProperty({ enum: [NotamFactKind.Obstacle] })
  kind!: NotamFactKind.Obstacle;

  @ApiProperty({ description: 'Kind of obstacle, as the NOTAM names it' })
  obstacle!: string;

  @ApiProperty({
    type: NotamPosition,
    isArray: true,
    description: 'Where it stands',
  })
  positions!: NotamPosition[];

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Highest elevation stated, above sea level',
  })
  elevationFt!: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Greatest height stated, above the ground',
  })
  heightFt!: number | null;

  @ApiProperty({ description: 'Whether its lights are out' })
  isUnlit!: boolean;
}

export class ActivityFact {
  @ApiProperty({ enum: [NotamFactKind.Activity] })
  kind!: NotamFactKind.Activity;

  @ApiProperty({
    enum: ActivityType,
    enumName: 'NotamActivityType',
    description: 'What goes on',
  })
  activity!: ActivityType;

  @ApiProperty({ type: NotamPosition, isArray: true, description: 'Where' })
  positions!: NotamPosition[];

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Radius around the position',
  })
  radiusNm!: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Highest altitude stated',
  })
  upperFt!: number | null;
}

export class WildlifeFact {
  @ApiProperty({ enum: [NotamFactKind.Wildlife] })
  kind!: NotamFactKind.Wildlife;
}

export class RescueFact {
  @ApiProperty({ enum: [NotamFactKind.Rescue] })
  kind!: NotamFactKind.Rescue;

  @ApiProperty({
    type: Number,
    nullable: true,
    description:
      'Rescue and firefighting category; null when the NOTAM gives several',
  })
  category!: number | null;
}

export class WorksFact {
  @ApiProperty({ enum: [NotamFactKind.Works] })
  kind!: NotamFactKind.Works;

  @ApiProperty({
    enum: ClosureFacility,
    enumName: 'ClosureFacility',
    description: 'What it is about on the ground',
  })
  facility!: ClosureFacility;

  @ApiProperty({
    type: String,
    isArray: true,
    description:
      'Its names; empty when all of them are meant, or none is named',
  })
  names!: string[];
}

export class HoursFact {
  @ApiProperty({ enum: [NotamFactKind.Hours] })
  kind!: NotamFactKind.Hours;

  @ApiProperty({
    description:
      "Hours the airport or a service keeps, in the NOTAM's own words",
  })
  hours!: string;
}

/** Some flights need permission first, or can't stay parked. */
export class PermissionFact {
  @ApiProperty({ enum: [NotamFactKind.Permission] })
  kind!: NotamFactKind.Permission;
}

export class RenameFact {
  @ApiProperty({ enum: [NotamFactKind.Rename] })
  kind!: NotamFactKind.Rename;

  @ApiProperty({
    enum: ClosureFacility,
    enumName: 'ClosureFacility',
    description: 'What is renamed',
  })
  facility!: ClosureFacility;

  @ApiProperty({ description: 'Name until now' })
  from!: string;

  @ApiProperty({ description: 'New name' })
  to!: string;
}

/** Announces a chart or AIP change, or lists NOTAMs: nothing to act on now. */
export class PublicationFact {
  @ApiProperty({ enum: [NotamFactKind.Publication] })
  kind!: NotamFactKind.Publication;
}

/** What a NOTAM is about on the ground; no names means all there are, or unnamed. */
export type NotamPlace = Pick<WorksFact, 'facility' | 'names'>;

/** One class per kind of fact, for the API document. */
export const NOTAM_FACTS = [
  ClosureFact,
  SurfaceFact,
  DistancesFact,
  NavaidFact,
  LightingFact,
  MarkingFact,
  ServiceFact,
  FrequencyFact,
  ProcedureFact,
  ObstacleFact,
  ActivityFact,
  WildlifeFact,
  RescueFact,
  WorksFact,
  HoursFact,
  PermissionFact,
  RenameFact,
  PublicationFact,
];

export type NotamFact =
  | ClosureFact
  | SurfaceFact
  | DistancesFact
  | NavaidFact
  | LightingFact
  | MarkingFact
  | ServiceFact
  | FrequencyFact
  | ProcedureFact
  | ObstacleFact
  | ActivityFact
  | WildlifeFact
  | RescueFact
  | WorksFact
  | HoursFact
  | PermissionFact
  | RenameFact
  | PublicationFact;

export type NotamText = {
  text: string;
  qcode: string;
  /** Tells the year of a snow report, which carries none. */
  issuedAt: Date;
};

export type NotamReading = {
  facts: NotamFact[];
  /** False when the NOTAM closes something the rules could not read. */
  isUnderstood: boolean;
};
