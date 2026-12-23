import {
  GroundDetail,
  GroundPosition,
  GroundSection,
} from '../ground-detail.model';
import { applyGroundCorrections } from './ground-map.calculation';

const A: GroundPosition = [20.1, 52.1];
const B: GroundPosition = [20.2, 52.2];
const C: GroundPosition = [20.3, 52.3];

const IMPORTED = {
  taxiways: [
    { id: 'way/1', name: 'A', path: [A, B] },
    { id: 'way/5', name: 'B', path: [A, B] },
  ],
  windsocks: [{ id: 'node/2', position: A }],
  aprons: [{ id: 'way/1', name: 'Apron 1', outlines: [[A, B], [B]] }],
  construction: [{ id: 'way/4', paths: [[B, A]] }],
} as unknown as GroundDetail;

describe('applyGroundCorrections', () => {
  it.each([
    [
      'a point',
      GroundSection.Windsocks,
      'node/2',
      [[C]],
      { id: 'node/2', position: C },
    ],
    [
      'a line, keeping its name',
      GroundSection.Taxiways,
      'way/1',
      [[C, B]],
      { id: 'way/1', name: 'A', path: [C, B] },
    ],
    [
      'every outline',
      GroundSection.Aprons,
      'way/1',
      [[C, B], [C]],
      { id: 'way/1', name: 'Apron 1', outlines: [[C, B], [C]] },
    ],
    [
      'a construction site',
      GroundSection.Construction,
      'way/4',
      [[C, A]],
      { id: 'way/4', paths: [[C, A]] },
    ],
  ])('places %s', (_, section, elementId, lines, expected) => {
    const map = applyGroundCorrections(IMPORTED, [
      { section, elementId, lines },
    ]);

    expect(map).toEqual({
      ...IMPORTED,
      [section]: [expected, ...IMPORTED[section].slice(1)],
    });
  });

  it('applies several corrections in one section', () => {
    const map = applyGroundCorrections(IMPORTED, [
      { section: GroundSection.Taxiways, elementId: 'way/1', lines: [[C, A]] },
      { section: GroundSection.Taxiways, elementId: 'way/5', lines: [[C, B]] },
    ]);

    expect(map.taxiways.map(({ path }) => path)).toEqual([
      [C, A],
      [C, B],
    ]);
  });

  it('adds nothing for an element the import no longer holds', () => {
    const map = applyGroundCorrections(IMPORTED, [
      { section: GroundSection.Windsocks, elementId: 'node/9', lines: [[C]] },
    ]);

    expect(map).toEqual(IMPORTED);
  });

  it('leaves the import itself alone', () => {
    const before = structuredClone(IMPORTED);

    applyGroundCorrections(IMPORTED, [
      { section: GroundSection.Windsocks, elementId: 'node/2', lines: [[C]] },
    ]);

    expect(IMPORTED).toEqual(before);
  });
});
