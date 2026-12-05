import { hashSeatMaps } from './layout-version.calculation';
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
