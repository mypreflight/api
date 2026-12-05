import { LoadingPosition } from '../hold-layout.model';
import { loadingPositionOf, samePosition } from '../mapper/hold-layout.mapper';

export class OccupiedPositions {
  private readonly taken: LoadingPosition[];

  constructor(positions: LoadingPosition[] = []) {
    this.taken = positions.map(loadingPositionOf);
  }

  has(position: LoadingPosition): boolean {
    return this.taken.some((taken) => samePosition(taken, position));
  }

  add(position: LoadingPosition): void {
    this.taken.push(loadingPositionOf(position));
  }
}
