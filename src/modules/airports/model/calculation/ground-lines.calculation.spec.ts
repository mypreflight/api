import { GroundCorrectionStatus } from '../ground-correction.model';
import {
  GroundDetail,
  GroundPosition,
  GroundSection,
} from '../ground-detail.model';
import { correctionStatus, importedLines } from './ground-lines.calculation';

const A: GroundPosition = [20.1, 52.1];
const B: GroundPosition = [20.2, 52.2];

const DETAIL = {
  taxiways: [{ id: 'way/1', path: [A, B] }],
  windsocks: [{ id: 'node/2', position: A }],
  aprons: [{ id: 'relation/3', outlines: [[A, B], [B]] }],
  construction: [{ id: 'way/4', paths: [[B, A]] }],
} as unknown as GroundDetail;

describe('importedLines', () => {
  it.each([
    ['a point', GroundSection.Windsocks, 'node/2', [[A]]],
    ['a line', GroundSection.Taxiways, 'way/1', [[A, B]]],
    ['every outline', GroundSection.Aprons, 'relation/3', [[A, B], [B]]],
    ['a construction site', GroundSection.Construction, 'way/4', [[B, A]]],
  ])('reads %s', (_, section, id, lines) => {
    expect(importedLines(DETAIL, section, id)).toEqual(lines);
  });

  it('looks only in the section named', () => {
    expect(importedLines(DETAIL, GroundSection.Aprons, 'way/1')).toBeNull();
  });
});

describe('correctionStatus', () => {
  it.each([
    ['current while OpenStreetMap draws it as before', [[A]], 'current'],
    ['changed once OpenStreetMap has moved it', [[B]], 'changed'],
    ['gone once OpenStreetMap no longer holds it', null, 'gone'],
  ])('is %s', (_, now, status) => {
    expect(correctionStatus([[A]], now as GroundPosition[][] | null)).toBe(
      status as GroundCorrectionStatus,
    );
  });
});
