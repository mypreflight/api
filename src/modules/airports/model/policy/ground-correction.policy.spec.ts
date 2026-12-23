import { GroundLinesDoNotFitError } from '../error/ground-detail.error';
import { GroundPosition } from '../ground-detail.model';
import { assertFitsElement } from './ground-correction.policy';

const P: GroundPosition = [20.1, 52.1];

describe('assertFitsElement', () => {
  it.each([
    ['a point moved', [[P]], [[P]]],
    ['a line with a corner more', [[P, P, P]], [[P, P]]],
    [
      'every part of an outline',
      [
        [P, P],
        [P, P],
      ],
      [
        [P, P],
        [P, P],
      ],
    ],
  ])('takes %s', (_, lines, imported) => {
    expect(() => assertFitsElement(lines, imported)).not.toThrow();
  });

  it.each([
    ['a point drawn as a line', [[P, P]], [[P]]],
    ['a line shrunk to a point', [[P]], [[P, P]]],
    [
      'an outline that lost a part',
      [[P, P]],
      [
        [P, P],
        [P, P],
      ],
    ],
  ])('refuses %s', (_, lines, imported) => {
    expect(() => assertFitsElement(lines, imported)).toThrow(
      GroundLinesDoNotFitError,
    );
  });
});
