import { CabinCapacityExceededError } from '../error/manifest.error';
import {
  assertBreakdownFitsCabins,
  breakdownFitsCabins,
} from './manifest.policy';

const KL738_CABINS = { business: 30, economy: 156 };

describe('assertBreakdownFitsCabins', () => {
  it('accepts a breakdown naming only real cabins', () => {
    expect(() =>
      assertBreakdownFitsCabins(KL738_CABINS, { business: 30, economy: 120 }),
    ).not.toThrow();
  });

  it('refuses a breakdown asking for more than a cabin holds', () => {
    expect(() =>
      assertBreakdownFitsCabins(KL738_CABINS, { business: 40 }),
    ).toThrow(CabinCapacityExceededError);
  });
});

describe('breakdownFitsCabins', () => {
  it('fits a breakdown naming only real cabins within their seats', () => {
    expect(
      breakdownFitsCabins(KL738_CABINS, { business: 30, economy: 120 }),
    ).toBe(true);
  });

  it('does not fit a breakdown asking for more than a cabin holds', () => {
    expect(breakdownFitsCabins(KL738_CABINS, { business: 40 })).toBe(false);
  });

  it('does not fit a breakdown naming a cabin the layout lacks', () => {
    expect(breakdownFitsCabins(KL738_CABINS, { first: 4 })).toBe(false);
  });
});
