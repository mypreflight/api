import {
  standAttributesFromGsx,
  standNamesFromGsxParking,
} from './gsx-stand.mapper';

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

describe('standAttributesFromGsx', () => {
  it('reads the wingspan, jet bridge and hydrant GSX lists', () => {
    expect(
      standAttributesFromGsx([
        'Gate Heavy',
        'SafeDockTS24',
        'jetway',
        'underground fuel',
        'no stairs',
        'no bus',
        'max wingspan 82m',
      ]),
    ).toEqual({ maxWingspan: 82, bridge: 'yes', fuelingOptions: 'hydrant' });
  });

  it.each([
    ['max wingspan 36.9m', { maxWingspan: 36 }],
    ['Max Wingspan 24 m', { maxWingspan: 24 }],
    ['max wingspan 0m', {}],
    ['max wingspan 120m', {}],
    ['max wingspan', {}],
  ])('reads %p as %p', (property, attributes) => {
    expect(standAttributesFromGsx([property])).toEqual(attributes);
  });

  it('takes what GSX does not list as silence', () => {
    expect(
      standAttributesFromGsx(['no jetway', 'no stairs', 'fuel truck']),
    ).toEqual({});
  });
});
