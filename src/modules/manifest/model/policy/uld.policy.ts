import { HeaviestPiece } from '../commodity.model';
import { HoldPosition } from '../hold-layout.model';
import { PieceLimit, UldSpec } from '../uld.model';

function descending(values: number[]): number[] {
  return [...values].sort((one, other) => other - one);
}

export function fits(spec: UldSpec, position: HoldPosition): boolean {
  return (
    position.acceptedBases.includes(spec.base) &&
    position.acceptedContours.includes(spec.contour)
  );
}

export function pieceFits(
  piece: HeaviestPiece | undefined,
  limit: PieceLimit,
  tilt = false,
): boolean {
  if (!piece) {
    return true;
  }

  if (tilt) {
    const sides = descending([piece.lengthCm, piece.widthCm, piece.heightCm]);
    const room = descending([limit.lengthCm, limit.widthCm, limit.heightCm]);

    return sides.every((side, index) => side <= room[index]);
  }

  const [long, short] = descending([piece.lengthCm, piece.widthCm]);
  const [roomLong, roomShort] = descending([limit.lengthCm, limit.widthCm]);

  return (
    piece.heightCm <= limit.heightCm && long <= roomLong && short <= roomShort
  );
}
