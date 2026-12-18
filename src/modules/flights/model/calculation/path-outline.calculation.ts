import { roundTo } from '../../../../core/utils/number';
import {
  OutlinePoint,
  PATH_OUTLINE_DECIMALS,
  PATH_OUTLINE_TOLERANCE_DEGREES,
  PathPoint,
} from '../path-outline.model';

// A map draws the outline as straight lines in longitude and latitude, so that is where a dropped report's
// offset is measured, with longitude shrunk by the cosine of the latitude. Near the pole the shrink stops,
// or a track over it would lose the turns its longitude makes there.
const MIN_LONGITUDE_SCALE = Math.cos((80 * Math.PI) / 180);

type Range = [number, number];

function unwrapAcrossAntimeridian(points: PathPoint[]): OutlinePoint[] {
  const unwrapped: OutlinePoint[] = [];
  let shift = 0;
  let previous: number | null = null;

  for (const { latitude, longitude } of points) {
    if (previous !== null && longitude - previous > 180) shift -= 360;
    if (previous !== null && longitude - previous < -180) shift += 360;
    previous = longitude;
    unwrapped.push([latitude, longitude + shift]);
  }

  return unwrapped;
}

function wrapLongitude(longitude: number): number {
  return ((((longitude + 180) % 360) + 360) % 360) - 180;
}

function offsetFromLine(
  point: OutlinePoint,
  start: OutlinePoint,
  end: OutlinePoint,
): number {
  const meanLatitude = ((start[0] + end[0]) / 2) * (Math.PI / 180);
  const scale = Math.max(Math.cos(meanLatitude), MIN_LONGITUDE_SCALE);
  const [startY, startX] = [start[0], start[1] * scale];
  const [endY, endX] = [end[0], end[1] * scale];
  const [pointY, pointX] = [point[0], point[1] * scale];
  const [dx, dy] = [endX - startX, endY - startY];
  const lengthSquared = dx * dx + dy * dy;
  const along =
    lengthSquared === 0
      ? 0
      : Math.min(
          1,
          Math.max(
            0,
            ((pointX - startX) * dx + (pointY - startY) * dy) / lengthSquared,
          ),
        );

  return Math.hypot(
    pointX - (startX + along * dx),
    pointY - (startY + along * dy),
  );
}

// Douglas–Peucker: keep the report furthest from the line between two kept ones while it is further than the tolerance
function simplify(points: OutlinePoint[], tolerance: number): OutlinePoint[] {
  if (points.length < 3) {
    return points;
  }

  const kept = points.map(
    (_, index) => index === 0 || index === points.length - 1,
  );
  const ranges: Range[] = [[0, points.length - 1]];

  for (let range = ranges.pop(); range !== undefined; range = ranges.pop()) {
    const [first, last] = range;
    let furthest = -1;
    let furthestOffset = tolerance;

    for (let index = first + 1; index < last; index++) {
      const offset = offsetFromLine(points[index], points[first], points[last]);

      if (offset > furthestOffset) {
        furthest = index;
        furthestOffset = offset;
      }
    }

    if (furthest !== -1) {
      kept[furthest] = true;
      ranges.push([first, furthest], [furthest, last]);
    }
  }

  return points.filter((_, index) => kept[index]);
}

export function outlinePath(points: PathPoint[]): OutlinePoint[] {
  return simplify(
    unwrapAcrossAntimeridian(points),
    PATH_OUTLINE_TOLERANCE_DEGREES,
  ).map(([latitude, longitude]) => [
    roundTo(latitude, PATH_OUTLINE_DECIMALS),
    roundTo(wrapLongitude(longitude), PATH_OUTLINE_DECIMALS),
  ]);
}
