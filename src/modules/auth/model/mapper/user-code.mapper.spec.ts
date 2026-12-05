import { formatUserCode, normalizeUserCode } from './user-code.mapper';

describe('user codes', () => {
  it('shows a user code in two halves', () => {
    expect(formatUserCode('SFCDNLVQ')).toBe('SFCD-NLVQ');
  });

  it.each([
    ['SFCD-NLVQ', 'SFCDNLVQ'],
    ['sfcd-nlvq', 'SFCDNLVQ'],
    ['sfcdnlvq', 'SFCDNLVQ'],
    [' SFCD NLVQ ', 'SFCDNLVQ'],
  ])('reads %p as the stored code', (typed, stored) => {
    expect(normalizeUserCode(typed)).toBe(stored);
  });
});
