import { DomainEvent } from './event';

export enum PostcardEventType {
  PostcardDrawingWasRequested = 'postcard.drawing-requested',
}

type PostcardDrawingWasRequestedPayload = {
  cityId: string;
  name: string;
  country: string;
};

/** Always `emit` it, never `emitAsync`: a drawing takes far longer than a request. */
export class PostcardDrawingWasRequestedEvent extends DomainEvent {
  public static readonly name = PostcardEventType.PostcardDrawingWasRequested;

  constructor(public readonly payload: PostcardDrawingWasRequestedPayload) {
    super();
  }
}
