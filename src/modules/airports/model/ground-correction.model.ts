import { ApiProperty } from '@nestjs/swagger';
import {
  GroundDetail,
  GroundPosition,
  GroundSection,
} from './ground-detail.model';

/** What the import says now about an element Operations corrected. */
export enum GroundCorrectionStatus {
  Current = 'current',
  Changed = 'changed',
  Gone = 'gone',
}

export class GroundCorrectionAuthor {
  @ApiProperty({
    description: 'User unique identifier',
    example: '721ab705-8608-4386-86b4-2f391a3655a7',
  })
  id!: string;

  @ApiProperty({ description: 'User name', example: 'Alice Doe' })
  name!: string;
}

export class GroundCorrection {
  @ApiProperty({
    description: 'Correction unique identifier',
    example: '0b6ff0a5-8c39-4b1f-9d0c-6f0f2f3c7b51',
  })
  id!: string;

  @ApiProperty({
    description: 'The kind of element corrected',
    enum: GroundSection,
    example: GroundSection.Windsocks,
  })
  section!: GroundSection;

  @ApiProperty({
    description: 'The element corrected, as OpenStreetMap identifies it',
    example: 'node/6213410524',
  })
  elementId!: string;

  @ApiProperty({
    description:
      'Where the element is, in place of what OpenStreetMap says: a line for each of its parts, and one line of one position for a point. Positions are longitude, then latitude.',
    type: 'array',
    items: {
      type: 'array',
      items: { type: 'array', items: { type: 'number' } },
    },
    example: [[[20.952918, 52.170908]]],
  })
  lines!: GroundPosition[][];

  @ApiProperty({
    description:
      'What the last import says about the element. `current`: OpenStreetMap still draws it as it did when it was corrected. `changed`: OpenStreetMap has redrawn it since, and the correction still stands. `gone`: OpenStreetMap no longer holds it, so there is nothing to correct.',
    enum: GroundCorrectionStatus,
    example: GroundCorrectionStatus.Current,
  })
  status!: GroundCorrectionStatus;

  @ApiProperty({
    description: 'When the element was last corrected',
    example: '2026-12-23T14:05:00.000Z',
    type: String,
    format: 'date-time',
  })
  correctedAt!: Date;

  @ApiProperty({
    description: 'Who corrected it last, null when their account is gone',
    type: GroundCorrectionAuthor,
    nullable: true,
  })
  correctedBy!: GroundCorrectionAuthor | null;
}

/** As stored: with what OpenStreetMap said when the correction was made. */
export interface StoredGroundCorrection {
  id: string;
  section: GroundSection;
  elementId: string;
  lines: GroundPosition[][];
  importedLines: GroundPosition[][];
  correctedAt: Date;
  correctedBy: GroundCorrectionAuthor | null;
}

export class CorrectableGroundDetail {
  @ApiProperty({
    description: 'When the detail was read from OpenStreetMap',
    example: '2026-12-23T12:32:00.000Z',
    type: String,
    format: 'date-time',
  })
  pulledAt!: Date;

  @ApiProperty({
    description:
      'The detail as OpenStreetMap holds it, corrections not applied',
    type: GroundDetail,
  })
  imported!: GroundDetail;

  @ApiProperty({
    description: 'What Operations corrected by hand, latest first',
    type: [GroundCorrection],
  })
  corrections!: GroundCorrection[];
}
