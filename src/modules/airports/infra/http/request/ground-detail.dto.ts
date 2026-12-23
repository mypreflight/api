import { PickType } from '@nestjs/swagger';
import { IsEnum, Matches } from 'class-validator';
import { IsPositionLines } from '../../../../../core/validation/is-position-lines.validator';
import {
  CorrectableGroundDetail,
  GroundCorrection,
} from '../../../model/ground-correction.model';
import {
  GroundDetailPullState,
  GroundPosition,
  GroundSection,
} from '../../../model/ground-detail.model';

export class GetGroundDetailPullResponse extends GroundDetailPullState {}

export class GetGroundDetailResponse extends CorrectableGroundDetail {}

export class CorrectGroundElementRequest extends PickType(GroundCorrection, [
  'section',
  'elementId',
  'lines',
] as const) {
  @IsEnum(GroundSection)
  declare section: GroundSection;

  @Matches(/^(node|way|relation)\/\d{1,20}$/, {
    message: 'elementId must be an OpenStreetMap element, such as way/4887042',
  })
  declare elementId: string;

  @IsPositionLines()
  declare lines: GroundPosition[][];
}
