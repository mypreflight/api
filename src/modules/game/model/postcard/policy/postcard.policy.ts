import { PostcardStatus } from '../postcard.model';
import { PostcardArtAlreadyBeingDrawnError } from '../error/postcard.error';

export function assertCanRedrawPostcard(
  status: PostcardStatus,
  artUuid: string | null,
): void {
  if (status === PostcardStatus.Pending && artUuid) {
    throw new PostcardArtAlreadyBeingDrawnError();
  }
}
