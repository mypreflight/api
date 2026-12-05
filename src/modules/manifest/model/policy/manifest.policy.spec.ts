import { CabinCapacityExceededError } from '../error/manifest.error';
import { assertBreakdownFitsCabins } from './manifest.policy';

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
