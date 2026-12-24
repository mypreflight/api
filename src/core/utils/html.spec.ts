import { decodeEntities } from './html';

describe('decodeEntities', () => {
  it.each([
    ['TWY &apos;C2&apos;', "TWY 'C2'"],
    ['QNH1006 &amp; TEMPO', 'QNH1006 & TEMPO'],
    ['WINGSPAN &lt; 36M', 'WINGSPAN < 36M'],
    ['A&#xA;B&#39;', "A\nB'"],
  ])('reads "%s"', (text, expected) => {
    expect(decodeEntities(text)).toBe(expected);
  });

  it.each(['R&D; ON REQ', 'A & B', '&#x110000;'])(
    'leaves "%s", which holds no entity, as it is',
    (text) => {
      expect(decodeEntities(text)).toBe(text);
    },
  );
});
