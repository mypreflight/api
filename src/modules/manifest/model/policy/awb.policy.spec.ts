import { isWellFormedAwb } from './awb.policy';

describe('isWellFormedAwb', () => {
  it('refuses a number whose check digit does not match', () => {
    expect(isWellFormedAwb('020-53729072')).toBe(false);
  });

  it('refuses a number of the wrong shape', () => {
    expect(isWellFormedAwb('020-5372907')).toBe(false);
    expect(isWellFormedAwb('20-53729071')).toBe(false);
    expect(isWellFormedAwb('020 53729071')).toBe(false);
    expect(isWellFormedAwb('')).toBe(false);
  });
});
