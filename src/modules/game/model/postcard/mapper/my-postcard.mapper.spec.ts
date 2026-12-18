import { HeldPostcard } from '../../../infra/database/postcard/user-postcards.repository';
import {
  CityLanding,
  CityLandings,
} from '../../../../statistics/model/statistics.model';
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

function landingOn(day: number): CityLanding {
  const date = `2026-01-${String(day).padStart(2, '0')}`;

  return {
    landedAt: new Date(`${date}T11:45:00.000Z`),
    airport: {
      id: '5f0e3a1c-2b4d-4e6f-8a9b-1c2d3e4f5a6b',
      icaoCode: 'EDDF',
      name: 'Frankfurt am Main',
      timezone: 'Europe/Berlin',
    },
    flight: {
      id: `48760636-9520-4863-b32f-f3618556fe${String(day).padStart(2, '0')}`,
      flightNumber: `LH${day}`,
    },
  };
}

function landingsOn(...days: number[]): CityLandings {
  return {
    cityId: 'e8e8d77d-4b22-42cb-b163-13d54eec3597',
    landings: days.map(landingOn),
  };
}

describe('toMyPostcard', () => {
  it('carries the visits, the first landing and every landing in the city', () => {
    const landings = landingsOn(3, 9, 14);
    const postcard = toMyPostcard(held, landings);

    expect(postcard.visits).toBe(3);
    expect(postcard.firstLanding).toEqual(landingOn(3));
    expect(postcard.landings).toEqual(landings.landings);
    expect(postcard.country).toEqual({ code: 'DE', name: 'Germany' });
  });

  it('carries eight landings whole', () => {
    const days = Array.from({ length: 8 }, (_, index) => index + 1);
    const postcard = toMyPostcard(held, landingsOn(...days));

    expect(postcard.visits).toBe(8);
    expect(postcard.landings.map(({ flight }) => flight.flightNumber)).toEqual(
      days.map((day) => `LH${day}`),
    );
  });

  it('keeps the first landing and the seven latest beyond eight', () => {
    const days = Array.from({ length: 20 }, (_, index) => index + 1);
    const postcard = toMyPostcard(held, landingsOn(...days));

    expect(postcard.visits).toBe(20);
    expect(postcard.firstLanding).toEqual(landingOn(1));
    expect(postcard.landings.map(({ flight }) => flight.flightNumber)).toEqual([
      'LH1',
      'LH14',
      'LH15',
      'LH16',
      'LH17',
      'LH18',
      'LH19',
      'LH20',
    ]);
  });

  it('counts no visit and no landing when none is on record', () => {
    const postcard = toMyPostcard(held, undefined);

    expect(postcard.visits).toBe(0);
    expect(postcard.firstLanding).toBeNull();
    expect(postcard.landings).toEqual([]);
  });
});
