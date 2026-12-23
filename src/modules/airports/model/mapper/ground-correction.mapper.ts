import {
  correctionStatus,
  importedLines,
} from '../calculation/ground-lines.calculation';
import {
  GroundCorrection,
  StoredGroundCorrection,
} from '../ground-correction.model';
import { GroundDetail } from '../ground-detail.model';

export function toGroundCorrection(
  stored: StoredGroundCorrection,
  detail: GroundDetail,
): GroundCorrection {
  const { importedLines: linesWhenCorrected, ...correction } = stored;
  const linesNow = importedLines(detail, stored.section, stored.elementId);

  return {
    ...correction,
    status: correctionStatus(linesWhenCorrected, linesNow),
  };
}
