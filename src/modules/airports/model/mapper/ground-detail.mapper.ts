import { gunzipSync, gzipSync } from 'zlib';
import {
  OsmAirportGround,
  OsmCoordinates,
} from '../../../../core/provider/osm/type/osm.types';
import { roundTo } from '../../../../core/utils/number';
import {
  GroundDetail,
  GroundDetailCounts,
  GroundDetailSummary,
  GroundPosition,
  StoredGroundDetail,
} from '../ground-detail.model';

/** About 10 cm on the ground, which is finer than OpenStreetMap is drawn. */
const POSITION_DECIMALS = 6;

function toPosition(point: OsmCoordinates): GroundPosition {
  return [
    roundTo(point.longitude, POSITION_DECIMALS),
    roundTo(point.latitude, POSITION_DECIMALS),
  ];
}

/** Lines drawn by hand, to the precision the import is kept at. */
export function toGroundLines(lines: GroundPosition[][]): GroundPosition[][] {
  return lines.map((line) =>
    line.map(([longitude, latitude]) => toPosition({ longitude, latitude })),
  );
}

function toPositions(points: OsmCoordinates[]): GroundPosition[] {
  return points.map(toPosition);
}

export function toGroundDetail(ground: OsmAirportGround): GroundDetail {
  return {
    taxiways: ground.taxiways.map(({ path, ...taxiway }) => ({
      ...taxiway,
      path: toPositions(path),
    })),
    holdingPoints: ground.holdingPoints.map(({ coordinates, ...point }) => ({
      ...point,
      position: toPosition(coordinates),
    })),
    standLines: ground.standLines.map(({ path, ...line }) => ({
      ...line,
      path: toPositions(path),
    })),
    aprons: ground.aprons.map(({ outlines, ...apron }) => ({
      ...apron,
      outlines: outlines.map(toPositions),
    })),
    buildings: ground.buildings.map(({ outlines, ...building }) => ({
      ...building,
      outlines: outlines.map(toPositions),
    })),
    jetBridges: ground.jetBridges.map(({ path, ...bridge }) => ({
      ...bridge,
      path: toPositions(path),
    })),
    controlTowers: ground.controlTowers.map(({ coordinates, ...tower }) => ({
      ...tower,
      position: toPosition(coordinates),
    })),
    approachLights: ground.approachLights.map(({ coordinates, ...light }) => ({
      ...light,
      position: toPosition(coordinates),
    })),
    papis: ground.papis.map(({ coordinates, ...papi }) => ({
      ...papi,
      position: toPosition(coordinates),
    })),
    windsocks: ground.windsocks.map(({ coordinates, ...windsock }) => ({
      ...windsock,
      position: toPosition(coordinates),
    })),
    stopways: ground.stopways.map(({ path, ...stopway }) => ({
      ...stopway,
      path: toPositions(path),
    })),
    navaids: ground.navaids.map(({ coordinates, ...navaid }) => ({
      ...navaid,
      position: toPosition(coordinates),
    })),
    construction: ground.construction.map(({ paths, ...site }) => ({
      ...site,
      paths: paths.map(toPositions),
    })),
  };
}

/** Gzipped JSON, a third smaller than Postgres keeps the same JSON itself. */
export function packGroundDetail(
  detail: GroundDetail,
): Uint8Array<ArrayBuffer> {
  return new Uint8Array(gzipSync(JSON.stringify(detail)));
}

export function unpackGroundDetail(packed: Uint8Array): GroundDetail {
  return JSON.parse(gunzipSync(packed).toString('utf8')) as GroundDetail;
}

function toCounts(detail: GroundDetail): GroundDetailCounts {
  return {
    taxiways: detail.taxiways.length,
    holdingPoints: detail.holdingPoints.length,
    standLines: detail.standLines.length,
    aprons: detail.aprons.length,
    buildings: detail.buildings.length,
    jetBridges: detail.jetBridges.length,
    controlTowers: detail.controlTowers.length,
    approachLights: detail.approachLights.length,
    papis: detail.papis.length,
    windsocks: detail.windsocks.length,
    stopways: detail.stopways.length,
    navaids: detail.navaids.length,
    construction: detail.construction.length,
  };
}

export function toGroundDetailSummary(
  stored: StoredGroundDetail,
): GroundDetailSummary {
  return { pulledAt: stored.pulledAt, counts: toCounts(stored.detail) };
}
