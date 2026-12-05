import { assertCanRedrawPostcard } from './postcard.policy';
import { PostcardStatus } from '../postcard.model';
import { PostcardArtAlreadyBeingDrawnError } from '../error/postcard.error';

describe('assertCanRedrawPostcard', () => {
  it('refuses while the art is being drawn', () => {
    expect(() =>
      assertCanRedrawPostcard(PostcardStatus.Pending, 'art-uuid'),
    ).toThrow(PostcardArtAlreadyBeingDrawnError);
  });

  it('redraws a pending postcard whose art was never started', () => {
    expect(() =>
      assertCanRedrawPostcard(PostcardStatus.Pending, null),
    ).not.toThrow();
  });

  it.each(
    Object.values(PostcardStatus).filter(
      (status) => status !== PostcardStatus.Pending,
    ),
  )('redraws a %s postcard', (status) => {
    expect(() => assertCanRedrawPostcard(status, 'art-uuid')).not.toThrow();
  });
});
