import { ApiProperty } from '@nestjs/swagger';
import { GroundSection } from './ground-detail.model';
import { OsmPullFailureReason } from './osm-pull.model';
import { ProposedResource } from './osm-upgrade.model';

export const DATA_CHANGES_LISTED = 100;

export enum AirportDataChangeKind {
  Created = 'created',
  CreatedFromSkylink = 'created_from_skylink',
  Edited = 'edited',
  CrewProposal = 'crew_proposal',
  GsxProposal = 'gsx_proposal',
  OsmReview = 'osm_review',
  OsmImport = 'osm_import',
  GroundDetailImport = 'ground_detail_import',
}

export enum DataRecordOutcome {
  Added = 'added',
  Updated = 'updated',
  Removed = 'removed',
  Failed = 'failed',
}

/** How a change came about and whose decision it was, null for the platform's own. */
export interface DataChangeOrigin {
  kind: AirportDataChangeKind;
  changedById: string | null;
}

const VALUE_SCHEMA = {
  nullable: true,
  oneOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }],
};

export type DataFieldValue = string | number | boolean | null;

export class DataFieldChange {
  @ApiProperty({ description: 'Field that was written', example: 'length' })
  field!: string;

  @ApiProperty({
    description:
      'Value before the change. Null when there was none, and always for a position, an outline or a link to another record, which are listed without their values.',
    example: 2037,
    ...VALUE_SCHEMA,
  })
  before!: DataFieldValue;

  @ApiProperty({
    description: 'Value after the change, null on the same terms',
    example: 2100,
    ...VALUE_SCHEMA,
  })
  after!: DataFieldValue;
}

export class DataRecordChange {
  @ApiProperty({
    description: 'Kind of record that changed',
    enum: ProposedResource,
    example: ProposedResource.Runway,
  })
  resource!: ProposedResource;

  @ApiProperty({
    description:
      'Section of the ground detail a correction moved an element of. Null for every other change.',
    enum: GroundSection,
    nullable: true,
    example: null,
  })
  section!: GroundSection | null;

  @ApiProperty({
    description:
      "The record's designator or name when it changed. Null for the airport itself, for the whole ground detail and for an element without a name.",
    type: 'string',
    nullable: true,
    example: '09',
  })
  label!: string | null;

  @ApiProperty({
    description: '`failed` is a record an import tried to write and could not',
    enum: DataRecordOutcome,
    example: DataRecordOutcome.Updated,
  })
  outcome!: DataRecordOutcome;

  @ApiProperty({
    description:
      'What was written on an updated record. Empty for a record that was added, removed or failed.',
    type: [DataFieldChange],
  })
  fields!: DataFieldChange[];
}

export class DataChangeAuthor {
  @ApiProperty({ example: '721ab705-8608-4386-86b4-2f391a3655a7' })
  id!: string;

  @ApiProperty({ example: 'Alice Doe' })
  name!: string;
}

export class AirportDataChange {
  @ApiProperty({ example: '6f1c5c0e-1f2b-4f0e-9a53-0d2f4b9f7a10' })
  id!: string;

  @ApiProperty({
    description:
      "`created` and `created_from_skylink` are the airport's start, `edited` a change Operations made by hand, `crew_proposal` and `gsx_proposal` accepted proposals, `osm_review` OpenStreetMap data Operations reviewed and applied, `osm_import` the background import nobody reviews, and `ground_detail_import` the ground detail read alone.",
    enum: AirportDataChangeKind,
    example: AirportDataChangeKind.OsmReview,
  })
  kind!: AirportDataChangeKind;

  @ApiProperty({ example: '2026-12-23T12:32:00.000Z' })
  changedAt!: Date;

  @ApiProperty({
    description:
      'Who made or accepted the change. Null when the platform did it by itself.',
    type: DataChangeAuthor,
    nullable: true,
  })
  changedBy!: DataChangeAuthor | null;

  @ApiProperty({
    description:
      'Version of the OpenStreetMap importer that read the data. Null for a change that read none, for a read that failed, and for an importer too old to say.',
    type: 'string',
    nullable: true,
    example: '2.2.0',
  })
  readerVersion!: string | null;

  @ApiProperty({
    description:
      'Why the import failed. Null for one that succeeded and for every other change.',
    enum: OsmPullFailureReason,
    nullable: true,
    example: null,
  })
  failure!: OsmPullFailureReason | null;

  @ApiProperty({
    description:
      'Every record the change touched. Empty for an import that found nothing new or failed.',
    type: [DataRecordChange],
  })
  records!: DataRecordChange[];
}
