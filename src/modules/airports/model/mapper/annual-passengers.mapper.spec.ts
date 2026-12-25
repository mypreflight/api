import {
  toAnnualPassengers,
  toAnnualPassengersRow,
} from './annual-passengers.mapper';

const ROW = {
  annualPassengers: 63100559,
  annualPassengersYear: 2025,
  annualPassengersSource: 'Eurostat',
};

describe('annual passengers', () => {
  it('reads a count with its year and source', () => {
    expect(toAnnualPassengers(ROW)).toEqual({
      count: 63100559,
      year: 2025,
      source: 'Eurostat',
    });
  });

  it('keeps a count of zero', () => {
    expect(toAnnualPassengers({ ...ROW, annualPassengers: 0 })?.count).toBe(0);
  });

  it.each([
    'annualPassengers',
    'annualPassengersYear',
    'annualPassengersSource',
  ])('reads no count when %s is missing', (column) => {
    expect(toAnnualPassengers({ ...ROW, [column]: null })).toBeNull();
  });

  it('writes all three together, clears them with null and leaves them alone when left out', () => {
    expect(
      toAnnualPassengersRow({
        count: 63100559,
        year: 2025,
        source: 'Eurostat',
      }),
    ).toEqual(ROW);
    expect(toAnnualPassengersRow(null)).toEqual({
      annualPassengers: null,
      annualPassengersYear: null,
      annualPassengersSource: null,
    });
    expect(toAnnualPassengersRow(undefined)).toEqual({});
  });
});
