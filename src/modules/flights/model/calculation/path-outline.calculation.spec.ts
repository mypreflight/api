import { outlinePath } from './path-outline.calculation';
import { PathPoint } from '../path-outline.model';

function points(...pairs: [number, number][]): PathPoint[] {
  return pairs.map(([latitude, longitude]) => ({ latitude, longitude }));
}

describe('outlinePath', () => {
  it('outlines nothing when no report was recorded', () => {
    expect(outlinePath([])).toEqual([]);
  });

  it('keeps a single report', () => {
    expect(outlinePath(points([50.0333, 8.5706]))).toEqual([[50.0333, 8.5706]]);
  });

  it('keeps only the ends of a straight leg', () => {
    const leg = Array.from({ length: 50 }, (_, index): [number, number] => [
      50 + index * 0.1,
      8 + index * 0.2,
    ]);

    expect(outlinePath(points(...leg))).toEqual([
      [50, 8],
      [54.9, 17.8],
    ]);
  });

  it('keeps the report where the track turns', () => {
    expect(
      outlinePath(points([50, 8], [50, 9], [50, 10], [51, 10], [52, 10])),
    ).toEqual([
      [50, 8],
      [50, 10],
      [52, 10],
    ]);
  });

  it('drops wander within about 0.6 nm of the line and keeps wander beyond it', () => {
    expect(
      outlinePath(points([50, 8], [50.005, 8.5], [49.995, 9], [50, 9.5])),
    ).toEqual([
      [50, 8],
      [50, 9.5],
    ]);
    expect(
      outlinePath(points([50, 8], [50.05, 8.5], [49.95, 9], [50, 9.5])),
    ).toEqual([
      [50, 8],
      [50.05, 8.5],
      [49.95, 9],
      [50, 9.5],
    ]);
  });

  it('measures longitude shrunk by the latitude, where a degree east is shorter', () => {
    // 0.015° of longitude at 60° north is 0.0075° of latitude away
    expect(outlinePath(points([60, 10], [60.5, 10.015], [61, 10]))).toEqual([
      [60, 10],
      [61, 10],
    ]);
  });

  it('keeps a turn near the pole that a fully shrunk longitude would hide', () => {
    expect(outlinePath(points([84, 0], [85, 0.1], [86, 0]))).toEqual([
      [84, 0],
      [85, 0.1],
      [86, 0],
    ]);
  });

  it('draws a track across the antimeridian as the straight leg it is', () => {
    expect(
      outlinePath(
        points(
          [50, 179.5],
          [50, 179.8],
          [50, -179.9],
          [50, -179.6],
          [50, -179.3],
        ),
      ),
    ).toEqual([
      [50, 179.5],
      [50, -179.3],
    ]);
  });

  it('rounds to four decimals', () => {
    expect(
      outlinePath(points([50.033333, 8.570555], [40.641312, -73.778139])),
    ).toEqual([
      [50.0333, 8.5706],
      [40.6413, -73.7781],
    ]);
  });
});
