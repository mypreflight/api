import {
  AwardPostcardCommand,
  AwardPostcardHandler,
} from './award-postcard.command';
import { RequestPostcardDrawingCommand } from './request-postcard-drawing.command';

const USER_ID = '721ab705-8608-4386-86b4-2f391a3655a7';
const CITY_ID = 'b6e3a827-4d19-4f52-9c7a-3e8b5d1f6a94';
const POSTCARD_ID = '0f3d6a2e-9c14-4f0b-8a7d-2b5e1c8f4a63';
const AWARDED_AT = new Date('2026-12-25T10:00:00.000Z');

describe('AwardPostcardHandler', () => {
  it('awards the postcard and has it drawn if a diversion ended where no flight was planned to', async () => {
    const postcards = {
      claimForCity: jest
        .fn()
        .mockResolvedValue({ id: POSTCARD_ID, created: true }),
    };
    const userPostcards = { award: jest.fn().mockResolvedValue(undefined) };
    const commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
    const handler = new AwardPostcardHandler(
      postcards as never,
      userPostcards as never,
      commandBus as never,
    );

    await handler.execute(
      new AwardPostcardCommand(USER_ID, CITY_ID, AWARDED_AT),
    );

    expect(userPostcards.award).toHaveBeenCalledWith(
      expect.any(String),
      USER_ID,
      POSTCARD_ID,
      AWARDED_AT,
    );
    expect(commandBus.execute).toHaveBeenCalledWith(
      new RequestPostcardDrawingCommand(CITY_ID),
    );
  });
});
