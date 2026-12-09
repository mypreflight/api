import { isOperationsUser } from './flight-planner.mapper';

describe('isOperationsUser', () => {
  it.each([
    ['operations planned the flight', { role: 'Operations' }, true],
    ['a pilot imported the flight', { role: 'CabinCrew' }, false],
    ['an admin imported the flight', { role: 'Admin' }, false],
    ['nobody is recorded as its planner', null, false],
  ] as const)('when %s', (_, user, expected) => {
    expect(isOperationsUser(user)).toBe(expected);
  });
});
