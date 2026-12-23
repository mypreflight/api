import { GroundCorrectionStatus } from '../ground-correction.model';
import {
  GroundDetail,
  GroundPosition,
  GroundSection,
} from '../ground-detail.model';

/** The lines one element is drawn with, or null when the import lacks it. */
export function importedLines(
  detail: GroundDetail,
  section: GroundSection,
  elementId: string,
): GroundPosition[][] | null {
  const element = detail[section].find(({ id }) => id === elementId);

  if (element === undefined) {
    return null;
  }

  if ('position' in element) {
    return [[element.position]];
  }

  if ('path' in element) {
    return [element.path];
  }

  return 'outlines' in element ? element.outlines : element.paths;
}

/** Null for an element without a name, and for one no longer imported. */
export function elementName(
  detail: GroundDetail,
  section: GroundSection,
  elementId: string,
): string | null {
  const element = detail[section].find(({ id }) => id === elementId);

  return element !== undefined && 'name' in element ? element.name : null;
}

export function correctionStatus(
  linesWhenCorrected: GroundPosition[][],
  linesNow: GroundPosition[][] | null,
): GroundCorrectionStatus {
  if (linesNow === null) {
    return GroundCorrectionStatus.Gone;
  }

  return JSON.stringify(linesNow) === JSON.stringify(linesWhenCorrected)
    ? GroundCorrectionStatus.Current
    : GroundCorrectionStatus.Changed;
}
