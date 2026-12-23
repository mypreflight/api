import {
  OsmAirportData,
  OsmRunway,
} from '../../../../../core/provider/osm/type/osm.types';
import { AirportSnapshot } from '../../../infra/service/osm-airport-data.service';
import { DataQuality } from '../../../model/airport.model';
import { EMPTY_GROUND_DETAIL } from '../../../model/ground-detail.model';
import { CurrentAirportData } from '../../../model/osm-upgrade.model';
import {
  ProposedResource,
  PushOutcome,
} from '../../../model/osm-upgrade.model';
import {
  PushAirportOsmDataCommand,
  PushAirportOsmDataHandler,
} from './push-airport-osm-data.command';
import {
  AirportDataChangeKind,
  DataRecordOutcome,
} from '../../../model/airport-data-change.model';

const AIRPORT_ID = '5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf';
const LOCATION = { longitude: 8.786667, latitude: 53.0475 };

function osmRunway(overrides: Partial<OsmRunway> = {}): OsmRunway {
  return {
    designator: '09',
    length: 2000,
    width: 45,
    magneticHeading: 90,
    trueHeading: 88,
    elevation: 4,
    surfaceType: 'asphalt',
    lightingType: 'unknown',
    coordinates: LOCATION,
    ...overrides,
  };
}

const OSM_DATA: OsmAirportData = {
  icaoCode: 'EDDW',
  name: 'Bremen Airport',
  source: 'OpenStreetMap via Overpass',
  runways: [osmRunway(), osmRunway({ designator: '27', length: 2100 })],
  terminals: [],
  parkingPositions: [],
  gates: [
    {
      name: '6',
      category: 'schengen',
      terminal: 'HT',
      parkingPosition: '06',
      coordinates: LOCATION,
    },
  ],
};

const CURRENT: CurrentAirportData = {
  location: LOCATION,
  shape: null,
  runways: [
    {
      designator: '09',
      length: 2000,
      width: 45,
      trueHeading: 88,
      displace: null,
      elevation: 4,
      surfaceType: 'asphalt',
      coordinates: LOCATION,
    },
    {
      designator: '27',
      length: 2000,
      width: 45,
      trueHeading: 88,
      displace: null,
      elevation: 4,
      surfaceType: 'asphalt',
      coordinates: LOCATION,
    },
  ],
  terminals: [],
  parkingPositions: [],
  gates: [],
  groundDetail: null,
};

const REVIEWER_ID = '721ab705-8608-4386-86b4-2f391a3655a7';

describe('PushAirportOsmDataHandler', () => {
  let airportsRepository: {
    findById: jest.Mock;
    update: jest.Mock;
    finishOsmUpdate: jest.Mock;
  };
  let runwaysRepository: { update: jest.Mock; create: jest.Mock };
  let osmAirportData: {
    retained: jest.Mock;
    snapshot: jest.Mock;
    storeGroundDetail: jest.Mock;
  };
  let dataChanges: { recordImport: jest.Mock };
  let handler: PushAirportOsmDataHandler;

  beforeEach(() => {
    const snapshot: AirportSnapshot = {
      current: CURRENT,
      terminalIdByShortName: new Map(),
      parkingPositionIdByName: new Map(),
      runwayIdByDesignator: new Map([
        ['09', 'ea2c1a55-0cd1-4d63-9d3f-5b7c1f9d2a01'],
        ['27', 'ea2c1a55-0cd1-4d63-9d3f-5b7c1f9d2a02'],
      ]),
      gateIdByName: new Map(),
    };

    airportsRepository = {
      findById: jest.fn().mockResolvedValue({
        id: AIRPORT_ID,
        icaoCode: 'EDDW',
        location: LOCATION,
        shape: null,
        dataQuality: DataQuality.Low,
      }),
      update: jest.fn().mockResolvedValue(undefined),
      finishOsmUpdate: jest.fn().mockResolvedValue(undefined),
    };
    runwaysRepository = {
      update: jest.fn().mockResolvedValue(undefined),
      create: jest.fn().mockResolvedValue(undefined),
    };
    osmAirportData = {
      retained: jest.fn().mockResolvedValue({
        data: OSM_DATA,
        groundDetail: null,
        groundDetailFailure: null,
        pulledAt: '2026-08-30T10:00:00.000Z',
      }),
      snapshot: jest.fn().mockResolvedValue(snapshot),
      storeGroundDetail: jest.fn().mockResolvedValue(undefined),
    };
    dataChanges = { recordImport: jest.fn().mockResolvedValue(undefined) };

    handler = new PushAirportOsmDataHandler(
      airportsRepository as never,
      {} as never,
      {} as never,
      {} as never,
      runwaysRepository as never,
      osmAirportData as never,
      dataChanges as never,
    );
  });

  it('grades the airport flagship when a change lands', async () => {
    const result = await handler.execute(
      new PushAirportOsmDataCommand(AIRPORT_ID, ['runway:27'], REVIEWER_ID),
    );

    expect(result.totals.updated).toBe(1);
    expect(airportsRepository.update).toHaveBeenCalledTimes(1);
    expect(airportsRepository.update).toHaveBeenCalledWith(AIRPORT_ID, {
      dataQuality: DataQuality.Flagship,
    });
  });

  it('settles the background import when a reviewed change lands', async () => {
    await handler.execute(
      new PushAirportOsmDataCommand(AIRPORT_ID, ['runway:27'], REVIEWER_ID),
    );

    expect(airportsRepository.finishOsmUpdate).toHaveBeenCalledWith(AIRPORT_ID);
  });

  it('leaves the grade alone when nobody reviewed the changes it lands', async () => {
    const result = await handler.execute(
      new PushAirportOsmDataCommand(AIRPORT_ID, ['runway:27'], null),
    );

    expect(result.totals.updated).toBe(1);
    expect(runwaysRepository.update).toHaveBeenCalledTimes(1);
    expect(airportsRepository.update).not.toHaveBeenCalled();
    expect(airportsRepository.finishOsmUpdate).not.toHaveBeenCalled();
  });

  it('records what a review wrote, who applied it and which reader read it', async () => {
    osmAirportData.retained.mockResolvedValue({
      data: { ...OSM_DATA, readerVersion: '2.2.0' },
      groundDetail: null,
      groundDetailFailure: null,
      pulledAt: '2026-08-30T10:00:00.000Z',
    });

    await handler.execute(
      new PushAirportOsmDataCommand(AIRPORT_ID, ['runway:27'], REVIEWER_ID),
    );

    expect(dataChanges.recordImport).toHaveBeenCalledWith(
      AIRPORT_ID,
      { kind: AirportDataChangeKind.OsmReview, changedById: REVIEWER_ID },
      '2.2.0',
      [
        expect.objectContaining({
          resource: ProposedResource.Runway,
          label: '27',
          outcome: DataRecordOutcome.Updated,
        }),
        expect.objectContaining({
          resource: ProposedResource.Airport,
          fields: [
            {
              field: 'dataQuality',
              before: DataQuality.Low,
              after: DataQuality.Flagship,
            },
          ],
        }),
      ],
    );
  });

  it('records an unreviewed import without an author, and no version from a reader that gave none', async () => {
    await handler.execute(new PushAirportOsmDataCommand(AIRPORT_ID, [], null));

    expect(dataChanges.recordImport).toHaveBeenCalledWith(
      AIRPORT_ID,
      { kind: AirportDataChangeKind.OsmImport, changedById: null },
      null,
      [],
    );
  });

  it('writes only what OpenStreetMap changed on a stand, so its curated max wingspan stays', async () => {
    const standId = '1f806379-1929-4970-9539-73d4d4fae6c3';
    const moved = { longitude: 8.787, latitude: 53.048 };
    const parkingPositionsRepository = {
      update: jest.fn().mockResolvedValue(undefined),
    };
    osmAirportData.retained.mockResolvedValue({
      data: {
        ...OSM_DATA,
        parkingPositions: [
          {
            name: '06',
            terminal: 'HT',
            bridge: 'no',
            stairs: 'unknown',
            deicing: 'no',
            gpu: 'unknown',
            pca: 'unknown',
            type: 'straight-in',
            spotType: 'passenger',
            assistance: 'none',
            location: 'remote',
            noiseSensitivity: 'no',
            fuelingOptions: 'unknown',
            coordinates: moved,
          },
        ],
      },
      groundDetail: null,
      groundDetailFailure: null,
      pulledAt: '2026-08-30T10:00:00.000Z',
    });
    osmAirportData.snapshot.mockResolvedValue({
      current: {
        ...CURRENT,
        terminals: [],
        parkingPositions: [
          {
            name: '06',
            terminal: 'HT',
            location: 'gate',
            coordinates: LOCATION,
          },
        ],
      },
      terminalIdByShortName: new Map([
        ['HT', '25efac38-9878-4d05-8c76-946c92fd665c'],
      ]),
      parkingPositionIdByName: new Map([['06', standId]]),
      runwayIdByDesignator: new Map(),
      gateIdByName: new Map(),
    });
    handler = new PushAirportOsmDataHandler(
      airportsRepository as never,
      {} as never,
      parkingPositionsRepository as never,
      {} as never,
      runwaysRepository as never,
      osmAirportData as never,
      dataChanges as never,
    );

    const result = await handler.execute(
      new PushAirportOsmDataCommand(
        AIRPORT_ID,
        ['parkingPosition:06'],
        REVIEWER_ID,
      ),
    );

    expect(result.totals.updated).toBe(1);
    expect(parkingPositionsRepository.update).toHaveBeenCalledWith(standId, {
      coordinates: moved,
    });
  });

  it('leaves the grade alone when every change is skipped', async () => {
    const result = await handler.execute(
      new PushAirportOsmDataCommand(AIRPORT_ID, ['runway:09'], REVIEWER_ID),
    );

    expect(result.totals).toEqual({
      added: 0,
      removed: 0,
      updated: 0,
      skipped: 1,
      failed: 0,
    });
    expect(airportsRepository.update).not.toHaveBeenCalled();
  });

  it('leaves the grade alone when every change fails', async () => {
    const result = await handler.execute(
      new PushAirportOsmDataCommand(AIRPORT_ID, ['gate:6'], REVIEWER_ID),
    );

    expect(result.changes).toEqual([
      {
        key: 'gate:6',
        outcome: PushOutcome.Failed,
        reason:
          'Requires terminal HT, which does not exist and was not pushed alongside it.',
      },
    ]);
    expect(airportsRepository.update).not.toHaveBeenCalled();
  });

  it('creates a runway from the start of its pavement, displaced threshold included', async () => {
    const pavement = { longitude: 20.9814133, latitude: 52.149373 };
    const runway: OsmRunway = {
      designator: '33',
      length: 3690,
      width: 60,
      magneticHeading: 330,
      trueHeading: 332,
      surfaceType: 'asphalt',
      lightingType: 'unknown',
      coordinates: { longitude: 20.9768601, latitude: 52.1545836 },
      displacedThreshold: { length: 657, runwayStart: pavement },
    };
    osmAirportData.retained.mockResolvedValue({
      data: { ...OSM_DATA, runways: [runway] },
      groundDetail: null,
      groundDetailFailure: null,
      pulledAt: '2026-12-23T10:00:00.000Z',
    });

    await handler.execute(
      new PushAirportOsmDataCommand(AIRPORT_ID, ['runway:33'], REVIEWER_ID),
    );

    expect(runwaysRepository.create).toHaveBeenCalledWith(
      AIRPORT_ID,
      expect.any(String),
      expect.objectContaining({ displace: 657, coordinates: pavement }),
    );
  });

  describe('with the ground detail in the pull', () => {
    const groundDetail = {
      ...EMPTY_GROUND_DETAIL,
      windsocks: [{ id: 'node/1', position: [8.78, 53.04] }],
    };

    beforeEach(() =>
      osmAirportData.retained.mockResolvedValue({
        data: OSM_DATA,
        groundDetail,
        groundDetailFailure: null,
        pulledAt: '2026-12-23T10:00:00.000Z',
      }),
    );

    it('stores what was reviewed, dated when it was read', async () => {
      const result = await handler.execute(
        new PushAirportOsmDataCommand(
          AIRPORT_ID,
          ['groundDetail:all'],
          REVIEWER_ID,
        ),
      );

      expect(result.changes).toEqual([
        { key: 'groundDetail:all', outcome: PushOutcome.Added, reason: null },
      ]);
      expect(osmAirportData.storeGroundDetail).toHaveBeenCalledWith(
        AIRPORT_ID,
        groundDetail,
        new Date('2026-12-23T10:00:00.000Z'),
      );
    });

    it('neither grades the airport nor settles its import on its own', async () => {
      await handler.execute(
        new PushAirportOsmDataCommand(
          AIRPORT_ID,
          ['groundDetail:all'],
          REVIEWER_ID,
        ),
      );

      expect(airportsRepository.update).not.toHaveBeenCalled();
      expect(airportsRepository.finishOsmUpdate).not.toHaveBeenCalled();
    });

    it('leaves it alone when it was not selected', async () => {
      await handler.execute(
        new PushAirportOsmDataCommand(AIRPORT_ID, ['runway:27'], REVIEWER_ID),
      );

      expect(osmAirportData.storeGroundDetail).not.toHaveBeenCalled();
    });
  });
});
