import { resolveHoldVariant } from './hold-variant.mapper';
import { positionsOf } from './hold-layout.mapper';

describe('hold variant resolution', () => {
  it('resolves an assigned variant the type offers', () => {
    expect(resolveHoldVariant('A320', 'a320-cls')?.id).toBe('a320-cls');
  });

  it('falls back to the type default when nothing is assigned', () => {
    expect(resolveHoldVariant('A320', null)?.id).toBe('a320-bulk');
  });

  it('gives a bulk-only type its single variant', () => {
    expect(resolveHoldVariant('B738', null)?.id).toBe('b738-bulk');
  });

  it('resolves nothing for a type carrying no curated hold data', () => {
    expect(resolveHoldVariant('C172', null)).toBeNull();
    expect(resolveHoldVariant('C172', 'anything')).toBeNull();
  });

  it('falls back to the default when the assigned variant is no longer offered', () => {
    expect(resolveHoldVariant('A320', 'a320-withdrawn')?.id).toBe('a320-bulk');
  });

  it('leaves an unassigned narrowbody without container positions', () => {
    expect(positionsOf(resolveHoldVariant('A320', null)!)).toEqual([]);
  });

  it('gives an assigned narrowbody its container positions', () => {
    expect(positionsOf(resolveHoldVariant('A320', 'a320-cls')!)).toHaveLength(
      7,
    );
  });
});
