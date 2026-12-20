import { ApiProperty } from '@nestjs/swagger';
import { OsmPullFailureReason } from './osm-pull.model';

/**
 * How long an attempt to import OpenStreetMap data holds its airport, and so
 * how long the next attempt waits after it: longer than the 90 seconds the
 * client waits for a read, plus the write.
 */
export const OSM_UPDATE_HOLD_SECONDS = 300;

export class AirportOsmUpdateFailure {
  @ApiProperty({
    description:
      "Why the import failed. `aerodrome_not_found`: OpenStreetMap holds no aerodrome under the airport's ICAO code. `too_large`: the airport's data is too large to be returned in one response. `unavailable`: OpenStreetMap could not be reached, the only reason the import is tried again.",
    enum: OsmPullFailureReason,
    example: OsmPullFailureReason.Unavailable,
  })
  reason!: OsmPullFailureReason;

  @ApiProperty({
    description:
      "When the latest attempt started, by the API's clock, a retry still running included",
    example: '2026-12-20T12:04:00.000Z',
    type: String,
    format: 'date-time',
  })
  failedAt!: Date;
}

/** An airport an attempt holds while it imports OpenStreetMap's data. */
export interface OsmUpdateClaim {
  airportId: string;
  icaoCode: string;
  attempt: number;
}
