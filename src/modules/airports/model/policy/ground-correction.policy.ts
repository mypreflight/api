import { GroundLinesDoNotFitError } from '../error/ground-detail.error';
import { GroundPosition } from '../ground-detail.model';

/**
 * A correction moves what the import holds and never turns it into something
 * else: a point stays one point, and a line or an outline keeps its parts.
 */
export function assertFitsElement(
  lines: GroundPosition[][],
  imported: GroundPosition[][],
): void {
  const isPoint = imported.length === 1 && imported[0].length === 1;
  const fits = isPoint
    ? lines.length === 1 && lines[0].length === 1
    : lines.length === imported.length &&
      lines.every((line) => line.length >= 2);

  if (!fits) {
    throw new GroundLinesDoNotFitError();
  }
}
