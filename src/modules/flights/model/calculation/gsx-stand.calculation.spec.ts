import {
  matchGsxStand,
  standCoordinatesFromGsx,
} from './gsx-stand.calculation';

const stand = (name: string) => ({ id: name, name });

describe('matchGsxStand', () => {
  it('finds the stand GSX names after its designation', () => {
    const stands = [stand('563'), stand('564'), stand('565')];

    expect(matchGsxStand('Terminal 5C (551-596)|Stand 564', stands)).toBe(
      stands[1],
    );
  });

  it.each([
    ['Stand 5', '05'],
    ['Gate A05', 'A5'],
    ['Gate B42', 'B 42'],
    ['gate n-4', 'N4'],
  ])('matches %p to the stand named %p', (parking, name) => {
    const stands = [stand(name), stand('Z9')];

    expect(matchGsxStand(parking, stands)).toBe(stands[0]);
  });

  it('prefers a stand named exactly as GSX names it', () => {
    const stands = [stand('1'), stand('Remote 1')];

    expect(matchGsxStand('Remote 1', stands)).toBe(stands[1]);
  });

  it('reads only the stand, never the group GSX files it under', () => {
    const stands = [stand('7')];

    expect(matchGsxStand('Terminal 5|Gate 7', stands)).toBe(stands[0]);
    expect(matchGsxStand('Terminal 8|Gate 7', stands)).toBe(stands[0]);
  });

  it('never takes an area for a stand', () => {
    expect(matchGsxStand('Ramp 5', [stand('5')])).toBeNull();
    expect(matchGsxStand('Remote 5', [stand('5')])).toBeNull();
  });

  it('gives nothing when two stands answer to the name', () => {
    expect(matchGsxStand('Stand 5', [stand('5'), stand('05')])).toBeNull();
  });

  it('gives nothing when no stand answers to the name', () => {
    expect(matchGsxStand('Stand 564', [stand('A14 AIRBUS')])).toBeNull();
  });

  it('gives nothing for an empty name', () => {
    expect(matchGsxStand('Terminal 1|', [stand('1')])).toBeNull();
  });
});

describe('standCoordinatesFromGsx', () => {
  const stand = { latitude: 51.4706, longitude: -0.4877 };

  it('proposes nothing without the aircraft position', () => {
    expect(standCoordinatesFromGsx(stand, null)).toBeNull();
  });

  it('proposes the aircraft position for a stand without coordinates', () => {
    expect(
      standCoordinatesFromGsx(null, {
        latitude: 51.47061234,
        longitude: -0.48771234,
      }),
    ).toEqual({ latitude: 51.470612, longitude: -0.487712 });
  });

  it('keeps coordinates within 100 m of where the aircraft parked', () => {
    expect(
      standCoordinatesFromGsx(stand, { latitude: 51.4714, longitude: -0.4877 }),
    ).toBeNull();
  });

  it('proposes the aircraft position when the stand is more than 100 m off', () => {
    expect(
      standCoordinatesFromGsx(stand, { latitude: 51.4716, longitude: -0.4877 }),
    ).toEqual({ latitude: 51.4716, longitude: -0.4877 });
  });
});
