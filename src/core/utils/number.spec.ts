import { roundTo } from './number';

describe('roundTo', () => {
  it('rounds to the given number of decimals', () => {
    expect(roundTo(12.345, 1)).toBe(12.3);
    expect(roundTo(12.3456, 3)).toBe(12.346);
  });

  it('rounds to a whole number with no decimals', () => {
    expect(roundTo(12.5, 0)).toBe(13);
  });
});
