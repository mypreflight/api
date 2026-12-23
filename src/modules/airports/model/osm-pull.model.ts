import { ApiProperty } from '@nestjs/swagger';

/** Reads of OpenStreetMap one background pull makes at most before it fails. */
export const OSM_PULL_ATTEMPTS = 3;

/** What a background pull reads: the reviewed records, or the ground detail. */
export enum OsmPullKind {
  Infrastructure = 'infrastructure',
  GroundDetail = 'ground-detail',
}

export enum OsmPullStatus {
  Idle = 'idle',
  Pulling = 'pulling',
  Failed = 'failed',
}

export enum OsmPullFailureReason {
  AerodromeNotFound = 'aerodrome_not_found',
  TooLarge = 'too_large',
  Unavailable = 'unavailable',
}

export class AirportOsmPullFailure {
  @ApiProperty({
    description:
      "Why the read failed. `aerodrome_not_found`: OpenStreetMap holds no aerodrome under the airport's ICAO code. `too_large`: the airport's data is too large to be returned in one response. `unavailable`: OpenStreetMap could not be reached, the only reason a pull reads again.",
    enum: OsmPullFailureReason,
    example: OsmPullFailureReason.Unavailable,
  })
  reason!: OsmPullFailureReason;

  @ApiProperty({
    description: 'The failure in words',
    example: 'OpenStreetMap airport data is unavailable.',
  })
  message!: string;
}

export class OsmPullProgress {
  @ApiProperty({
    description: 'Airport unique identifier',
    example: '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf',
  })
  airportId!: string;

  @ApiProperty({
    description:
      'What the background read of OpenStreetMap is doing. `pulling`: it is reading. `failed`: the last read failed, and `failure` says why. `idle`: no read is running and the last one, if any, succeeded.',
    enum: OsmPullStatus,
    example: OsmPullStatus.Pulling,
  })
  status!: OsmPullStatus;

  @ApiProperty({
    description:
      "While pulling, how many seconds ago the read started, by the API's clock. Null otherwise.",
    type: 'integer',
    nullable: true,
    example: 42,
  })
  elapsedSeconds!: number | null;

  @ApiProperty({
    description: `While pulling, which read of OpenStreetMap this is, from 1 to ${OSM_PULL_ATTEMPTS}. When failed, the read that failed last. Null when idle.`,
    type: 'integer',
    nullable: true,
    example: 1,
  })
  attempt!: number | null;

  @ApiProperty({
    description:
      'Why the last read failed: when failed, the final one; while pulling again, the read before this one. Null otherwise.',
    type: AirportOsmPullFailure,
    nullable: true,
  })
  failure!: AirportOsmPullFailure | null;
}

export class AirportOsmPullState extends OsmPullProgress {
  @ApiProperty({
    description:
      'Whether a pull is held for this airport, so `GET` on `enrich` answers the proposal from it without reading OpenStreetMap. A pull is held for an hour after it was read, and a read that fails leaves the one held before it.',
    example: false,
  })
  held!: boolean;
}

/** A background pull, kept while it runs and after it fails. */
export interface OsmPullJob {
  airportId: string;
  kind: OsmPullKind;
  status: OsmPullStatus.Pulling | OsmPullStatus.Failed;
  startedAt: Date;
  attempt: number;
  failure: AirportOsmPullFailure | null;
}
