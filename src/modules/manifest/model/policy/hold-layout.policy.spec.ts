import {
  HoldLayoutNotFoundError,
  HoldVariantNotFoundError,
} from '../error/cargo.error';
import { assertHoldVariantOffered } from './hold-layout.policy';

describe('assertHoldVariantOffered', () => {
  it('accepts a variant the type offers', () => {
    expect(() => assertHoldVariantOffered('A320', 'a320-cls')).not.toThrow();
  });

  it('refuses a variant the type does not offer', () => {
    expect(() => assertHoldVariantOffered('A320', 'b77w-ld3')).toThrow(
      HoldVariantNotFoundError,
    );
  });

  it('refuses any variant for a type carrying no curated hold data', () => {
    expect(() => assertHoldVariantOffered('C172', 'a320-cls')).toThrow(
      HoldLayoutNotFoundError,
    );
  });
});
