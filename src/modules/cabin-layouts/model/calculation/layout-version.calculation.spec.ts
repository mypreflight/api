import { hashSeatMaps, hasSeatPositions } from './layout-version.calculation';
import { realisticDeckPair, seat, seatMap } from '../mapper/seat-map.fixture';

describe('hashSeatMaps', () => {
  it('ignores the cache-busting parameter on asset URLs', () => {
    const before = seatMap('lh-32n');
    const after = seatMap('lh-32n', {
      assets: {
        image: 'https://cdn.example/lh-32n.webp?v=9999999999',
        imageNeutral: 'https://cdn.example/lh-32n.neutral.webp?v=9999999999',
        svg: 'https://maptool.example/lh-32n/svg',
        seatRects: 'https://maptool.example/lh-32n/seat-rects',
      },
    });

    expect(hashSeatMaps([after])).toBe(hashSeatMaps([before]));
  });

  it('changes when a seat changes', () => {
    const before = seatMap('lh-32n');
    const after = seatMap('lh-32n', {
      seats: [{ ...seat('01A', 'economy'), rating: 'red' }],
    });

    expect(hashSeatMaps([after])).not.toBe(hashSeatMaps([before]));
  });

  it('changes when the asset path itself changes', () => {
    const before = seatMap('lh-32n');
    const after = seatMap('lh-32n', {
      assets: { ...before.assets, svg: 'https://maptool.example/other/svg' },
    });

    expect(hashSeatMaps([after])).not.toBe(hashSeatMaps([before]));
  });

  it('does not depend on the order seat maps or seats arrive in', () => {
    const [main, upper] = realisticDeckPair();
    const shuffled = {
      ...main,
      seats: [...main.seats].reverse(),
    };

    expect(hashSeatMaps([upper, shuffled])).toBe(hashSeatMaps([main, upper]));
  });
});

describe('hashSeatMaps without seat positions', () => {
  const unlinked = seatMap('kl-738', {
    assets: {
      image: 'https://cdn.example/kl-738.webp?v=1',
      imageNeutral: 'https://cdn.example/kl-738.neutral.webp?v=1',
      svg: null,
      seatRects: null,
    },
    seats: [
      {
        ...seat('01A', 'business'),
        x: null,
        y: null,
        width: null,
        height: null,
        rotation: null,
        reversed: null,
        color: null,
      },
    ],
  });

  it('hashes a seat map whose drawing links AeroLOPA no longer publishes', () => {
    expect(hashSeatMaps([unlinked])).toBe(hashSeatMaps([{ ...unlinked }]));
  });

  it('differs from the same seats with their positions', () => {
    const positioned = seatMap('kl-738', {
      assets: unlinked.assets,
      seats: [{ ...seat('01A', 'business'), color: null }],
    });

    expect(hashSeatMaps([unlinked])).not.toBe(hashSeatMaps([positioned]));
  });
});

describe('hasSeatPositions', () => {
  const withoutPosition = {
    ...seat('02A', 'economy'),
    x: null,
    y: null,
    width: null,
    height: null,
    rotation: null,
    reversed: null,
  };

  it('holds when every seat on every deck has a position', () => {
    expect(hasSeatPositions(realisticDeckPair())).toBe(true);
  });

  it('fails when a deck carries seats without positions', () => {
    const [main, upper] = realisticDeckPair();

    expect(
      hasSeatPositions([main, { ...upper, seats: [withoutPosition] }]),
    ).toBe(false);
  });
});
