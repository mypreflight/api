import { StoredGroundCorrection } from '../ground-correction.model';
import {
  GroundDetail,
  GroundPosition,
  GroundSection,
} from '../ground-detail.model';

type GroundElement = GroundDetail[GroundSection][number];

type GroundMove = Pick<
  StoredGroundCorrection,
  'section' | 'elementId' | 'lines'
>;

function placeElement(
  element: GroundElement,
  lines: GroundPosition[][],
): GroundElement {
  if ('position' in element) {
    return { ...element, position: lines[0][0] };
  }

  if ('path' in element) {
    return { ...element, path: lines[0] };
  }

  return 'outlines' in element
    ? { ...element, outlines: lines }
    : { ...element, paths: lines };
}

/**
 * The import with every corrected element where Operations put it. A
 * correction whose element the import no longer holds adds nothing.
 */
export function applyGroundCorrections(
  imported: GroundDetail,
  corrections: GroundMove[],
): GroundDetail {
  const moved = new Map(
    corrections.map(({ section, elementId, lines }) => [
      `${section}:${elementId}`,
      lines,
    ]),
  );
  const sections = new Set(corrections.map(({ section }) => section));

  return {
    ...imported,
    ...Object.fromEntries(
      [...sections].map((section) => [
        section,
        imported[section].map((element) => {
          const lines = moved.get(`${section}:${element.id}`);

          return lines === undefined ? element : placeElement(element, lines);
        }),
      ]),
    ),
  };
}
