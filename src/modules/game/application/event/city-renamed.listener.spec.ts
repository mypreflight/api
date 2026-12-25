import { Logger } from '@nestjs/common';
import { CityWasRenamedEvent } from '../../../../core/domain/events/dto/city.event';
import { GeneratePostcardCommand } from '../command/postcard/generate-postcard.command';
import { CityRenamedListener } from './city-renamed.listener';

const CITY_ID = 'b6e3a827-4d19-4f52-9c7a-3e8b5d1f6a94';

const event = new CityWasRenamedEvent({
  cityId: CITY_ID,
  name: 'Knock',
  country: 'IE',
  previousName: 'Charlestown',
  previousCountry: 'IE',
});

describe('CityRenamedListener', () => {
  let commandBus: { execute: jest.Mock };

  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'log').mockImplementation();
    commandBus = { execute: jest.fn().mockResolvedValue(undefined) };
  });

  async function rename(postcard: unknown): Promise<void> {
    const postcards = { findByCity: jest.fn().mockResolvedValue(postcard) };

    await new CityRenamedListener(
      commandBus as never,
      postcards as never,
    ).onCityWasRenamed(event);
  }

  it('redraws a postcard that was drawn under the old name', async () => {
    await rename({ artUuid: 'art', imageUrl: 'https://postcards.example/a' });

    expect(commandBus.execute).toHaveBeenCalledWith(
      new GeneratePostcardCommand(CITY_ID, 'Knock', 'IE'),
    );
  });

  it.each([
    ['has no postcard', null],
    ['has one that was never drawn', { artUuid: null, imageUrl: null }],
  ])('draws nothing for a city that %s', async (_, postcard) => {
    await rename(postcard);

    expect(commandBus.execute).not.toHaveBeenCalled();
  });
});
