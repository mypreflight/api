import { OsmAirportGround } from '../../../../core/provider/osm/type/osm.types';
import {
  packGroundDetail,
  toGroundDetail,
  toGroundDetailSummary,
  unpackGroundDetail,
} from './ground-detail.mapper';

const at = (longitude: number, latitude: number) => ({ longitude, latitude });

const GROUND: OsmAirportGround = {
  taxiways: [
    {
      id: 'way/1',
      name: 'A',
      inUse: true,
      oneWay: false,
      maxWingspan: 36,
      color: 'blue',
      path: [at(8.12345678, 53.1), at(8.2, 53.2)],
    },
  ],
  holdingPoints: [
    {
      id: 'node/2',
      type: 'ils',
      name: 'A1',
      taxiway: 'A',
      bearing: 92,
      coordinates: at(8.3, 53.3),
    },
  ],
  standLines: [{ id: 'way/3', name: '5', path: [at(1, 2), at(3, 4)] }],
  aprons: [
    {
      id: 'relation/4',
      name: null,
      isDeicingPad: true,
      outlines: [[at(0, 0), at(1, 0), at(1, 1)], [at(5, 5)]],
    },
  ],
  buildings: [
    { id: 'way/5', name: null, type: 'hangar', outlines: [[at(0, 0)]] },
  ],
  jetBridges: [{ id: 'way/6', isMovable: true, path: [at(1, 1)] }],
  controlTowers: [{ id: 'node/7', name: 'Tower', coordinates: at(1, 1) }],
  approachLights: [{ id: 'node/8', color: 'red', coordinates: at(1, 1) }],
  papis: [{ id: 'node/9', runway: '09', coordinates: at(1, 1) }],
  windsocks: [{ id: 'node/10', coordinates: at(1, 1) }],
  stopways: [{ id: 'way/11', runway: '27', width: 45, path: [at(1, 1)] }],
  navaids: [
    {
      id: 'node/12',
      type: 'localizer',
      name: null,
      code: 'IBRE',
      frequency: '110.30',
      runway: '27',
      coordinates: at(1, 1),
    },
  ],
  construction: [
    { id: 'way/13', type: 'area', name: null, paths: [[at(1, 1)]] },
  ],
};

describe('toGroundDetail', () => {
  const detail = toGroundDetail(GROUND);

  it('writes a point as longitude and latitude, to six decimals', () => {
    expect(detail.taxiways[0].path).toEqual([
      [8.123457, 53.1],
      [8.2, 53.2],
    ]);
  });

  it('keeps everything OpenStreetMap says about an element, its id included', () => {
    expect(detail.holdingPoints).toEqual([
      {
        id: 'node/2',
        type: 'ils',
        name: 'A1',
        taxiway: 'A',
        bearing: 92,
        position: [8.3, 53.3],
      },
    ]);
  });

  it('keeps every outline of an element drawn in several parts', () => {
    expect(detail.aprons[0].outlines).toEqual([
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      [[5, 5]],
    ]);
  });

  it('carries every section over, with no coordinates object left in it', () => {
    expect(Object.keys(detail).sort()).toEqual(Object.keys(GROUND).sort());
    expect(JSON.stringify(detail)).not.toMatch(/coordinates|longitude/);
  });
});

describe('packGroundDetail', () => {
  it('gives back exactly what it packed', () => {
    const detail = toGroundDetail(GROUND);

    expect(unpackGroundDetail(packGroundDetail(detail))).toEqual(detail);
  });
});

describe('toGroundDetailSummary', () => {
  it('counts the elements of each kind', () => {
    const pulledAt = new Date('2026-12-23T12:32:00Z');
    const detail = toGroundDetail({ ...GROUND, windsocks: [] });

    expect(toGroundDetailSummary({ detail, pulledAt })).toEqual({
      pulledAt,
      counts: {
        taxiways: 1,
        holdingPoints: 1,
        standLines: 1,
        aprons: 1,
        buildings: 1,
        jetBridges: 1,
        controlTowers: 1,
        approachLights: 1,
        papis: 1,
        windsocks: 0,
        stopways: 1,
        navaids: 1,
        construction: 1,
      },
    });
  });
});
