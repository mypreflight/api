import { HeldPostcard } from '../../../infra/database/postcard/user-postcards.repository';
import { CityLandings } from '../../../../statistics/model/statistics.model';
import { PostcardStatus } from '../postcard.model';
import { toMyPostcard } from './my-postcard.mapper';

const held: HeldPostcard = {
  id: 'a1f6c2d4-0b3e-4c5d-9e8f-7a6b5c4d3e2f',
  awardedAt: new Date('2026-01-03T11:45:00.000Z'),
  seenAt: null,
  postcard: {
    id: '057741fa-357e-462e-a5c6-0d4e6091c685',
    status: PostcardStatus.Ready,
    imageUrl: 'https://files.example/postcards/dd8cd3b6.jpg',
    width: 1152,
    height: 1536,
    city: {
      id: 'e8e8d77d-4b22-42cb-b163-13d54eec3597',
      name: 'Frankfurt',
      country: 'DE',
    },
  },
};

const landings: CityLandings = {
  cityId: 'e8e8d77d-4b22-42cb-b163-13d54eec3597',
  visits: 3,
  firstLanding: {
    landedAt: new Date('2026-01-03T11:45:00.000Z'),
    airport: {
      id: '5f0e3a1c-2b4d-4e6f-8a9b-1c2d3e4f5a6b',
      icaoCode: 'EDDF',
      name: 'Frankfurt am Main',
      timezone: 'Europe/Berlin',
    },
    flight: {
      id: '48760636-9520-4863-b32f-f3618556feb7',
      flightNumber: 'LH41',
    },
  },
};

describe('toMyPostcard', () => {
  it('carries the visits and the first landing in the city', () => {
    const postcard = toMyPostcard(held, landings);

    expect(postcard.visits).toBe(3);
    expect(postcard.firstLanding).toEqual(landings.firstLanding);
    expect(postcard.country).toEqual({ code: 'DE', name: 'Germany' });
  });

  it('counts no visit and no first landing when none is on record', () => {
    const postcard = toMyPostcard(held, undefined);

    expect(postcard.visits).toBe(0);
    expect(postcard.firstLanding).toBeNull();
  });
});
