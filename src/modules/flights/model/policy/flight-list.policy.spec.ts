import {
  assertMayListByCaptain,
  assertScheduledDaysInOrder,
} from './flight-list.policy';
import {
  CannotListByCaptainError,
  ListingByCaptainRequiresSignInError,
  ScheduledDaysReversedError,
} from '../error/flight-list.error';

describe('flight list policy', () => {
  it('lets only Operations and admins list flights by their captain', () => {
    expect(() => assertMayListByCaptain('operations')).not.toThrow();
    expect(() => assertMayListByCaptain('admin')).not.toThrow();
    expect(() => assertMayListByCaptain('cabincrew')).toThrow(
      CannotListByCaptainError,
    );
    expect(() => assertMayListByCaptain(null)).toThrow(
      ListingByCaptainRequiresSignInError,
    );
  });

  it('takes one day, an open range or two days in order', () => {
    expect(() =>
      assertScheduledDaysInOrder('2026-01-03', '2026-01-03'),
    ).not.toThrow();
    expect(() =>
      assertScheduledDaysInOrder('2026-01-03', undefined),
    ).not.toThrow();
    expect(() =>
      assertScheduledDaysInOrder(undefined, '2026-01-03'),
    ).not.toThrow();
    expect(() =>
      assertScheduledDaysInOrder('2026-01-04', '2026-01-03'),
    ).toThrow(ScheduledDaysReversedError);
  });
});
