import { assertKeepsSeatPositions } from './cabin-layout.policy';
import { SeatPositionsWithdrawnError } from '../error/cabin-layout.error';

describe('assertKeepsSeatPositions', () => {
  it('refuses a revision without seat positions over one that has them', () => {
    expect(() => assertKeepsSeatPositions('kl-738', 1, true, false)).toThrow(
      new SeatPositionsWithdrawnError('kl-738', 1),
    );
  });

  it('allows a revision with seat positions over one that has them', () => {
    expect(() =>
      assertKeepsSeatPositions('kl-738', 1, true, true),
    ).not.toThrow();
  });

  it('allows a revision without seat positions over one that has none', () => {
    expect(() =>
      assertKeepsSeatPositions('kl-738', 1, false, false),
    ).not.toThrow();
  });

  it('allows a revision with seat positions over one that has none', () => {
    expect(() =>
      assertKeepsSeatPositions('kl-738', 1, false, true),
    ).not.toThrow();
  });
});
