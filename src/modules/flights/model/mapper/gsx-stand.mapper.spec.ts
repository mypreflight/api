import { standNamesFromGsxParking } from './gsx-stand.mapper';

describe('standNamesFromGsxParking', () => {
  it.each([
    ['Terminal 5C (551-596)|Stand 564', ['Stand 564', '564']],
    ['Gate A12', ['Gate A12', 'A12']],
    ['Remote Stand 12', ['Remote Stand 12']],
    ['Ramp 5', ['Ramp 5']],
    ['Parking Position 7', ['Parking Position 7', '7']],
    ['  Parking   7 ', ['Parking 7', '7']],
    ['B 42', ['B 42']],
    ['Gate', ['Gate']],
    ['Terminal 1|', []],
    ['', []],
  ])('reads %p as %p', (parking, names) => {
    expect(standNamesFromGsxParking(parking)).toEqual(names);
  });
});
