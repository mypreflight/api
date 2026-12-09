import { matchGsxStand } from './gsx-stand.calculation';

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
