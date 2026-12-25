import { PostcardDrawingWasRequestedEvent } from '../../../../../core/domain/events/dto/postcard.event';
import {
  RequestPostcardDrawingCommand,
  RequestPostcardDrawingHandler,
} from './request-postcard-drawing.command';

const CITY = {
  id: 'b6e3a827-4d19-4f52-9c7a-3e8b5d1f6a94',
  name: 'Knock',
  country: 'IE',
};

describe('RequestPostcardDrawingHandler', () => {
  let repository: { claimForCity: jest.Mock; startFirstDrawing: jest.Mock };
  let eventEmitter: { emit: jest.Mock };
  let handler: RequestPostcardDrawingHandler;

  beforeEach(() => {
    repository = {
      claimForCity: jest.fn().mockResolvedValue({ id: 'any', created: true }),
      startFirstDrawing: jest.fn().mockResolvedValue(CITY),
    };
    eventEmitter = { emit: jest.fn() };
    handler = new RequestPostcardDrawingHandler(
      repository as never,
      eventEmitter as never,
    );
  });

  it('asks for the drawing of a postcard that was never drawn', async () => {
    await handler.execute(new RequestPostcardDrawingCommand(CITY.id));

    expect(repository.claimForCity).toHaveBeenCalledWith(
      expect.any(String),
      CITY.id,
    );
    expect(eventEmitter.emit).toHaveBeenCalledTimes(1);
    const [event] = eventEmitter.emit.mock.calls[0] as [unknown];
    expect(event).toBeInstanceOf(PostcardDrawingWasRequestedEvent);
    expect(event).toMatchObject({
      payload: { cityId: CITY.id, name: 'Knock', country: 'IE' },
    });
  });

  it('pays for no second drawing once one was started', async () => {
    repository.startFirstDrawing.mockResolvedValue(null);

    await handler.execute(new RequestPostcardDrawingCommand(CITY.id));

    expect(eventEmitter.emit).not.toHaveBeenCalled();
  });
});
