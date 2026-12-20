import { SeatPositionsWithdrawnError } from '../error/cabin-layout.error';

export function assertKeepsSeatPositions(
  layoutId: string,
  revision: number,
  storedHasSeatPositions: boolean,
  fetchedHasSeatPositions: boolean,
): void {
  if (storedHasSeatPositions && !fetchedHasSeatPositions) {
    throw new SeatPositionsWithdrawnError(layoutId, revision);
  }
}
