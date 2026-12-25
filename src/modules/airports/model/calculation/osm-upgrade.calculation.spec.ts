import {
  OsmAirportData,
  OsmGate,
  OsmParkingPosition,
  OsmRunway,
  OsmTerminal,
} from '../../../../core/provider/osm/type/osm.types';
import { Coordinates } from '../airport.model';
import {
  buildProposal,
  inApplyOrder,
  summarize,
} from './osm-upgrade.calculation';
import { CurrentAirportData } from '../osm-upgrade.model';
import {
  EMPTY_GROUND_DETAIL,
  GroundDetail,
  GroundTaxiway,
} from '../ground-detail.model';
import {
  ProposedStatus,
  ProposedChange,
  ProposedResource,
} from '../osm-upgrade.model';

const at = (longitude: number, latitude: number): Coordinates => ({
  longitude,
  latitude,
});

const RING = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)];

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
    coordinates: at(8.77, 53.04),
    ...overrides,
  };
}

function osmTerminal(overrides: Partial<OsmTerminal> = {}): OsmTerminal {
  return {
    shortName: 'HT',
    fullName: 'Hauptterminal',
    averageTaxiTime: 0,
    operatorCodes: [],
    shape: RING,
    ...overrides,
  };
}

function osmStand(
  overrides: Partial<OsmParkingPosition> = {},
): OsmParkingPosition {
  return {
    name: '05',
    terminal: 'HT',
    bridge: 'no',
    stairs: 'no',
    deicing: 'no',
    gpu: 'no',
    pca: 'no',
    type: 'straight-in',
    spotType: 'other',
    assistance: 'none',
    location: 'remote',
    noiseSensitivity: 'no',
    fuelingOptions: 'none',
    coordinates: at(8.78, 53.05),
    ...overrides,
  };
}

function osmGate(overrides: Partial<OsmGate> = {}): OsmGate {
  return {
    name: '5',
    category: 'international',
    terminal: 'HT',
    parkingPosition: '05',
    coordinates: at(8.78, 53.05),
    ...overrides,
  };
}

function osm(overrides: Partial<OsmAirportData> = {}): OsmAirportData {
  return {
    icaoCode: 'EDDW',
    name: 'Bremen',
    source: 'OpenStreetMap via Overpass',
    runways: [],
    terminals: [],
    parkingPositions: [],
    gates: [],
    ...overrides,
  };
}

function current(
  overrides: Partial<CurrentAirportData> = {},
): CurrentAirportData {
  return {
    location: null,
    shape: null,
    runways: [],
    terminals: [],
    parkingPositions: [],
    gates: [],
    groundDetail: null,
    ...overrides,
  };
}

function propose(
  airport: OsmAirportData,
  held: CurrentAirportData,
  groundDetail: GroundDetail | null = null,
): ProposedChange[] {
  return buildProposal(airport, groundDetail, held);
}

function change(changes: ProposedChange[], key: string): ProposedChange {
  const found = changes.find((entry) => entry.key === key);

  expect(found).toBeDefined();

  return found as ProposedChange;
}

function fields(changes: ProposedChange[], key: string): string[] {
  return change(changes, key)
    .fields.map((field) => field.field)
    .sort();
}

describe('the airport itself', () => {
  it('reports a location OpenStreetMap agrees with as unchanged', () => {
    const changes = propose(
      osm({ location: at(8.78, 53.04) }),
      current({ location: at(8.78, 53.04) }),
    );

    expect(change(changes, 'airport:location').status).toBe(
      ProposedStatus.NotChanged,
    );
  });

  it('reports a location that moved as an update, with both values', () => {
    const changes = propose(
      osm({ location: at(8.79, 53.04) }),
      current({ location: at(8.78, 53.04) }),
    );

    expect(change(changes, 'airport:location')).toMatchObject({
      status: ProposedStatus.Updated,
      fields: [
        {
          field: 'location',
          current: at(8.78, 53.04),
          proposed: at(8.79, 53.04),
        },
      ],
    });
  });

  it('proposes a boundary the airport has never had', () => {
    const changes = propose(osm({ shape: RING }), current());

    expect(change(changes, 'airport:shape')).toMatchObject({
      status: ProposedStatus.Updated,
      fields: [{ field: 'shape', current: null, proposed: RING }],
    });
  });

  it('ignores a boundary wound the other way round', () => {
    const changes = propose(
      osm({ shape: [...RING].reverse() }),
      current({ shape: RING }),
    );

    expect(change(changes, 'airport:shape').status).toBe(
      ProposedStatus.NotChanged,
    );
  });

  it('spots a boundary that gained a point', () => {
    const changes = propose(
      osm({ shape: [...RING, at(0.5, 0.5)] }),
      current({ shape: RING }),
    );

    expect(change(changes, 'airport:shape').status).toBe(
      ProposedStatus.Updated,
    );
  });
});

describe('runways', () => {
  const existing = {
    designator: '09',
    length: 2000,
    width: 45,
    trueHeading: 88,
    displace: null,
    elevation: 4,
    surfaceType: 'asphalt',
    coordinates: at(8.77, 53.04),
  };

  it('proposes a runway the airport does not have, with every field it would write', () => {
    const changes = propose(osm({ runways: [osmRunway()] }), current());

    expect(change(changes, 'runway:09').status).toBe(ProposedStatus.Added);
    expect(fields(changes, 'runway:09')).toEqual([
      'coordinates',
      'designator',
      'displace',
      'elevation',
      'length',
      'lightingType',
      'magneticHeading',
      'surfaceType',
      'trueHeading',
      'width',
    ]);
  });

  it('reports a runway it agrees with as unchanged', () => {
    const changes = propose(
      osm({ runways: [osmRunway()] }),
      current({ runways: [existing] }),
    );

    expect(change(changes, 'runway:09').status).toBe(ProposedStatus.NotChanged);
  });

  it.each([
    ['length', { length: 2200 }],
    ['width', { width: 60 }],
    ['trueHeading', { trueHeading: 91 }],
    ['elevation', { elevation: 7 }],
    ['coordinates', { coordinates: at(8.78, 53.04) }],
  ])('proposes only the changed %s', (field, override) => {
    const changes = propose(
      osm({ runways: [osmRunway(override)] }),
      current({ runways: [existing] }),
    );

    expect(fields(changes, 'runway:09')).toEqual([field]);
  });

  it('never proposes a magnetic heading, which the provider derives from the designator', () => {
    // 09 always yields 90, so patching it would replace a surveyed value with
    // a rounded one.
    const changes = propose(
      osm({ runways: [osmRunway({ magneticHeading: 90 })] }),
      current({ runways: [existing] }),
    );

    expect(change(changes, 'runway:09').status).toBe(ProposedStatus.NotChanged);
  });

  it('never proposes lighting, which OpenStreetMap does not hold', () => {
    const changes = propose(
      osm({ runways: [osmRunway({ lightingType: 'unknown' })] }),
      current({ runways: [existing] }),
    );

    expect(fields(changes, 'runway:09')).toEqual([]);
  });

  it('does not overwrite a known surface with an unsurveyed one', () => {
    const changes = propose(
      osm({ runways: [osmRunway({ surfaceType: 'unknown' })] }),
      current({ runways: [existing] }),
    );

    expect(change(changes, 'runway:09').status).toBe(ProposedStatus.NotChanged);
  });

  it('does propose a surface OpenStreetMap has surveyed', () => {
    const changes = propose(
      osm({ runways: [osmRunway({ surfaceType: 'concrete' })] }),
      current({ runways: [existing] }),
    );

    expect(fields(changes, 'runway:09')).toEqual(['surfaceType']);
  });

  it('leaves an elevation alone when OpenStreetMap has none', () => {
    const runway = osmRunway();
    delete runway.elevation;

    const changes = propose(
      osm({ runways: [runway] }),
      current({ runways: [existing] }),
    );

    expect(change(changes, 'runway:09').status).toBe(ProposedStatus.NotChanged);
  });

  it('leaves a width alone when OpenStreetMap has none', () => {
    const runway = osmRunway();
    delete runway.width;

    const changes = propose(
      osm({ runways: [runway] }),
      current({ runways: [existing] }),
    );

    expect(change(changes, 'runway:09').status).toBe(ProposedStatus.NotChanged);
  });

  it('proposes a width for a runway held without one', () => {
    const changes = propose(
      osm({ runways: [osmRunway()] }),
      current({ runways: [{ ...existing, width: null }] }),
    );

    expect(change(changes, 'runway:09').fields).toEqual([
      { field: 'width', current: null, proposed: 45 },
    ]);
  });

  it('adds a runway OpenStreetMap has no width for, without one', () => {
    const runway = osmRunway();
    delete runway.width;

    const changes = propose(osm({ runways: [runway] }), current());

    expect(change(changes, 'runway:09').status).toBe(ProposedStatus.Added);
    expect(change(changes, 'runway:09').fields).toContainEqual({
      field: 'width',
      current: null,
      proposed: null,
    });
  });

  it('never puts a measured length over the one the airport holds', () => {
    const changes = propose(
      osm({ runways: [osmRunway({ length: 1987, isLengthMeasured: true })] }),
      current({ runways: [existing] }),
    );

    expect(change(changes, 'runway:09').status).toBe(ProposedStatus.NotChanged);
  });
});

describe('displaced thresholds', () => {
  const threshold = at(20.9768601, 52.1545836);
  const pavement = at(20.9814133, 52.149373);
  const reported = osmRunway({
    designator: '33',
    coordinates: threshold,
    displacedThreshold: { length: 657, runwayStart: pavement },
  });
  const held = {
    designator: '33',
    length: 2000,
    width: 45,
    trueHeading: 88,
    displace: 657,
    elevation: 4,
    surfaceType: 'asphalt',
    coordinates: pavement,
  };

  function proposed(changes: ProposedChange[], field: string): unknown {
    return change(changes, 'runway:33').fields.find(
      (entry) => entry.field === field,
    )?.proposed;
  }

  it('adds a runway from the start of its pavement, with the distance to the threshold', () => {
    const changes = propose(osm({ runways: [reported] }), current());

    expect(proposed(changes, 'coordinates')).toEqual(pavement);
    expect(proposed(changes, 'displace')).toBe(657);
  });

  it('proposes both on a runway held from its landing threshold', () => {
    const changes = propose(
      osm({ runways: [reported] }),
      current({ runways: [{ ...held, displace: 0, coordinates: threshold }] }),
    );

    expect(fields(changes, 'runway:33')).toEqual(['coordinates', 'displace']);
    expect(proposed(changes, 'coordinates')).toEqual(pavement);
    expect(proposed(changes, 'displace')).toBe(657);
  });

  it('agrees with a runway held from the start of its pavement', () => {
    const changes = propose(
      osm({ runways: [reported] }),
      current({ runways: [held] }),
    );

    expect(change(changes, 'runway:33').status).toBe(ProposedStatus.NotChanged);
  });

  it('leaves the one the airport holds alone when OpenStreetMap maps none', () => {
    const changes = propose(
      osm({ runways: [{ ...reported, displacedThreshold: undefined }] }),
      current({ runways: [held] }),
    );

    expect(change(changes, 'runway:33').status).toBe(ProposedStatus.NotChanged);
  });
});

describe('terminals', () => {
  it('proposes a terminal the airport does not have', () => {
    const changes = propose(osm({ terminals: [osmTerminal()] }), current());

    expect(change(changes, 'terminal:HT').status).toBe(ProposedStatus.Added);
    expect(fields(changes, 'terminal:HT')).toEqual([
      'averageTaxiTime',
      'fullName',
      'operatorCodes',
      'shape',
      'shortName',
      'text',
    ]);
  });

  it('proposes only the footprint for a terminal that exists', () => {
    const changes = propose(
      osm({
        terminals: [osmTerminal({ shape: [at(2, 2), at(3, 2), at(3, 3)] })],
      }),
      current({ terminals: [{ shortName: 'HT', shape: RING }] }),
    );

    expect(fields(changes, 'terminal:HT')).toEqual(['shape']);
  });

  it('never proposes a curated name, taxi time or operator list', () => {
    const changes = propose(
      osm({
        terminals: [
          osmTerminal({
            fullName: 'Terminal',
            averageTaxiTime: 0,
            operatorCodes: [],
            shape: RING,
          }),
        ],
      }),
      current({ terminals: [{ shortName: 'HT', shape: RING }] }),
    );

    expect(change(changes, 'terminal:HT').status).toBe(
      ProposedStatus.NotChanged,
    );
  });
});

describe('parking positions', () => {
  const existing = {
    name: '05',
    terminal: 'HT',
    location: 'remote',
    coordinates: at(8.78, 53.05),
  };

  it('needs its terminal when the airport has none by that name', () => {
    const changes = propose(
      osm({ terminals: [osmTerminal()], parkingPositions: [osmStand()] }),
      current(),
    );

    expect(change(changes, 'parkingPosition:05')).toMatchObject({
      status: ProposedStatus.Added,
      requires: ['terminal:HT'],
    });
  });

  it('needs nothing when its terminal is already there', () => {
    const changes = propose(
      osm({ parkingPositions: [osmStand()] }),
      current({ terminals: [{ shortName: 'HT', shape: null }] }),
    );

    expect(change(changes, 'parkingPosition:05').requires).toEqual([]);
  });

  it('proposes moving a stand to another terminal', () => {
    const changes = propose(
      osm({ parkingPositions: [osmStand({ terminal: 'NT' })] }),
      current({
        terminals: [
          { shortName: 'HT', shape: null },
          { shortName: 'NT', shape: null },
        ],
        parkingPositions: [existing],
      }),
    );

    expect(change(changes, 'parkingPosition:05')).toMatchObject({
      fields: [{ field: 'terminal', current: 'HT', proposed: 'NT' }],
      requires: [],
    });
  });

  it('promotes a remote stand once a gate boards onto it', () => {
    const changes = propose(
      osm({ parkingPositions: [osmStand({ location: 'gate' })] }),
      current({
        terminals: [{ shortName: 'HT', shape: null }],
        parkingPositions: [existing],
      }),
    );

    expect(fields(changes, 'parkingPosition:05')).toEqual(['location']);
  });

  it('never demotes a stand back to remote', () => {
    // OpenStreetMap saying `remote` means it mapped no gate within reach, which
    // is silence rather than evidence the jet bridge went away.
    const changes = propose(
      osm({ parkingPositions: [osmStand({ location: 'remote' })] }),
      current({
        terminals: [{ shortName: 'HT', shape: null }],
        parkingPositions: [{ ...existing, location: 'gate' }],
      }),
    );

    expect(change(changes, 'parkingPosition:05').status).toBe(
      ProposedStatus.NotChanged,
    );
  });
});

describe('gates', () => {
  const existing = {
    name: '5',
    terminal: 'HT',
    parkingPosition: '05',
    coordinates: at(8.78, 53.05),
  };

  it('needs both its terminal and its stand when neither is there', () => {
    const changes = propose(
      osm({
        terminals: [osmTerminal()],
        parkingPositions: [osmStand()],
        gates: [osmGate()],
      }),
      current(),
    );

    expect(change(changes, 'gate:5').requires).toEqual([
      'terminal:HT',
      'parkingPosition:05',
    ]);
  });

  it('needs only what is missing', () => {
    const changes = propose(
      osm({ parkingPositions: [osmStand()], gates: [osmGate()] }),
      current({ terminals: [{ shortName: 'HT', shape: null }] }),
    );

    expect(change(changes, 'gate:5').requires).toEqual(['parkingPosition:05']);
  });

  it('proposes a stand link the gate does not have yet', () => {
    const changes = propose(
      osm({ gates: [osmGate({ parkingPosition: '06' })] }),
      current({
        terminals: [{ shortName: 'HT', shape: null }],
        parkingPositions: [
          { name: '06', terminal: 'HT', location: 'gate', coordinates: null },
        ],
        gates: [{ ...existing, parkingPosition: null }],
      }),
    );

    expect(change(changes, 'gate:5')).toMatchObject({
      fields: [{ field: 'parkingPosition', current: null, proposed: '06' }],
      requires: [],
    });
  });

  it('never unlinks a gate OpenStreetMap found no stand for', () => {
    const changes = propose(
      osm({ gates: [osmGate({ parkingPosition: null })] }),
      current({
        terminals: [{ shortName: 'HT', shape: null }],
        gates: [existing],
      }),
    );

    expect(change(changes, 'gate:5').status).toBe(ProposedStatus.NotChanged);
  });
});

describe('records OpenStreetMap no longer reports', () => {
  const runway = {
    designator: '18',
    length: 1,
    width: 1,
    trueHeading: null,
    displace: null,
    elevation: null,
    surfaceType: 'asphalt',
    coordinates: at(0, 0),
  };

  it('reports a runway as removed, with nothing to write', () => {
    const changes = propose(osm(), current({ runways: [runway] }));

    expect(change(changes, 'runway:18')).toMatchObject({
      status: ProposedStatus.Removed,
      fields: [],
      requires: [],
    });
  });

  it('reports a boundary the airport has but OpenStreetMap does not', () => {
    const changes = propose(
      osm({ location: at(0, 0) }),
      current({ location: at(0, 0), shape: RING }),
    );

    expect(change(changes, 'airport:shape').status).toBe(
      ProposedStatus.Removed,
    );
  });

  it('never reports a location as removed, since the airport must have one', () => {
    const changes = propose(osm(), current({ location: at(0, 0) }));

    expect(changes).toEqual([]);
  });

  it('reports a terminal as removed, naming what has to go first', () => {
    const changes = propose(
      osm(),
      current({
        terminals: [{ shortName: 'X', shape: null }],
        parkingPositions: [
          { name: 'X1', terminal: 'X', location: 'gate', coordinates: null },
        ],
        gates: [
          {
            name: 'X1',
            terminal: 'X',
            parkingPosition: 'X1',
            coordinates: null,
          },
        ],
      }),
    );

    expect(change(changes, 'terminal:X')).toMatchObject({
      status: ProposedStatus.Removed,
      requires: ['parkingPosition:X1', 'gate:X1'],
    });
  });

  it('reports a stand as removed, naming the gates boarding onto it', () => {
    const changes = propose(
      osm({ terminals: [osmTerminal({ shortName: 'X', shape: undefined })] }),
      current({
        terminals: [{ shortName: 'X', shape: null }],
        parkingPositions: [
          { name: 'X1', terminal: 'X', location: 'gate', coordinates: null },
        ],
        gates: [
          {
            name: 'G1',
            terminal: 'X',
            parkingPosition: 'X1',
            coordinates: null,
          },
        ],
      }),
    );

    expect(change(changes, 'parkingPosition:X1')).toMatchObject({
      status: ProposedStatus.Removed,
      requires: ['gate:G1'],
    });
  });

  it('reports a gate as removed with nothing depending on it', () => {
    const changes = propose(
      osm(),
      current({
        gates: [
          {
            name: 'G1',
            terminal: 'X',
            parkingPosition: null,
            coordinates: null,
          },
        ],
      }),
    );

    expect(change(changes, 'gate:G1')).toMatchObject({
      status: ProposedStatus.Removed,
      requires: [],
    });
  });

  it('says nothing at all when the airport and OpenStreetMap are both empty', () => {
    expect(propose(osm(), current())).toEqual([]);
  });
});

describe('summarize', () => {
  it('counts each action', () => {
    const changes = propose(
      osm({
        location: at(0, 0),
        shape: RING,
        runways: [osmRunway(), osmRunway({ designator: '27' })],
        terminals: [osmTerminal()],
      }),
      current({
        location: at(0, 0),
        runways: [
          {
            designator: '09',
            length: 2000,
            width: 45,
            trueHeading: 88,
            displace: null,
            elevation: 4,
            surfaceType: 'asphalt',
            coordinates: at(8.77, 53.04),
          },
        ],
      }),
    );

    expect(summarize(changes)).toEqual({
      added: 2,
      removed: 0,
      updated: 1,
      notChanged: 2,
    });
  });
});

describe('inApplyOrder', () => {
  it('empties a terminal before removing it', () => {
    const changes = propose(
      osm(),
      current({
        terminals: [{ shortName: 'X', shape: null }],
        parkingPositions: [
          { name: 'X1', terminal: 'X', location: 'gate', coordinates: null },
        ],
        gates: [
          {
            name: 'G1',
            terminal: 'X',
            parkingPosition: 'X1',
            coordinates: null,
          },
        ],
        runways: [
          {
            designator: '18',
            length: 1,
            width: 1,
            trueHeading: null,
            displace: null,
            elevation: null,
            surfaceType: 'asphalt',
            coordinates: at(0, 0),
          },
        ],
      }),
    );

    expect(inApplyOrder(changes).map((entry) => entry.key)).toEqual([
      'gate:G1',
      'parkingPosition:X1',
      'terminal:X',
      'runway:18',
    ]);
  });

  it('runs every write before any removal', () => {
    const changes = propose(
      osm({ terminals: [osmTerminal()] }),
      current({
        gates: [
          {
            name: 'G1',
            terminal: 'X',
            parkingPosition: null,
            coordinates: null,
          },
        ],
      }),
    );

    expect(inApplyOrder(changes).map((entry) => entry.key)).toEqual([
      'terminal:HT',
      'gate:G1',
    ]);
  });

  it('moves the stands and gates still in use off a terminal before removing it', () => {
    const changes = propose(
      osm({
        terminals: [osmTerminal()],
        parkingPositions: [osmStand()],
        gates: [osmGate()],
      }),
      current({
        terminals: [{ shortName: 'OLD', shape: null }],
        parkingPositions: [
          { name: '05', terminal: 'OLD', location: 'gate', coordinates: null },
        ],
        gates: [
          {
            name: '5',
            terminal: 'OLD',
            parkingPosition: '05',
            coordinates: null,
          },
        ],
      }),
    );

    expect(inApplyOrder(changes).map((entry) => entry.key)).toEqual([
      'terminal:HT',
      'parkingPosition:05',
      'gate:5',
      'terminal:OLD',
    ]);
  });

  it('puts terminals before the stands that hang off them, and stands before their gates', () => {
    const changes = propose(
      osm({
        location: at(0, 0),
        runways: [osmRunway()],
        terminals: [osmTerminal()],
        parkingPositions: [osmStand()],
        gates: [osmGate()],
      }),
      current(),
    );

    expect(inApplyOrder(changes).map((entry) => entry.resource)).toEqual([
      ProposedResource.Terminal,
      ProposedResource.ParkingPosition,
      ProposedResource.Gate,
      ProposedResource.Runway,
      ProposedResource.Airport,
    ]);
  });

  it('leaves the proposal it was given untouched', () => {
    const changes = propose(
      osm({ location: at(0, 0), terminals: [osmTerminal()] }),
      current(),
    );
    const before = changes.map((entry) => entry.key);

    inApplyOrder(changes);

    expect(changes.map((entry) => entry.key)).toEqual(before);
  });
});

describe('the ground detail', () => {
  const taxiway = (id: string, name: string): GroundTaxiway => ({
    id,
    name,
    inUse: true,
    oneWay: false,
    maxWingspan: null,
    color: null,
    path: [
      [8.78, 53.04],
      [8.79, 53.05],
    ],
  });
  const detail = (...taxiways: GroundTaxiway[]): GroundDetail => ({
    ...EMPTY_GROUND_DETAIL,
    taxiways,
  });
  const A = taxiway('way/1', 'A');
  const B = taxiway('way/2', 'B');

  it('says nothing about it when the pull did not read it', () => {
    const changes = propose(osm(), current({ groundDetail: detail(A) }));

    expect(changes).toEqual([]);
  });

  it('is added whole to an airport that holds none, counting what it brings', () => {
    const changes = propose(osm(), current(), detail(A, B));

    expect(change(changes, 'groundDetail:all')).toEqual({
      key: 'groundDetail:all',
      resource: ProposedResource.GroundDetail,
      label: 'all',
      status: ProposedStatus.Added,
      fields: [{ field: 'taxiways', current: null, proposed: 2 }],
      requires: [],
    });
  });

  it('is unchanged when OpenStreetMap lists the same elements in another order', () => {
    const changes = propose(
      osm(),
      current({ groundDetail: detail(A, B) }),
      detail(B, A),
    );

    expect(change(changes, 'groundDetail:all').status).toBe(
      ProposedStatus.NotChanged,
    );
  });

  it('is unchanged when neither side has any', () => {
    const changes = propose(osm(), current(), detail());

    expect(change(changes, 'groundDetail:all').status).toBe(
      ProposedStatus.NotChanged,
    );
  });

  it('is updated when an element was redrawn, though none came or went', () => {
    const redrawn = { ...B, name: 'C' };
    const changes = propose(
      osm(),
      current({ groundDetail: detail(A, B) }),
      detail(A, redrawn),
    );

    expect(change(changes, 'groundDetail:all')).toMatchObject({
      status: ProposedStatus.Updated,
      fields: [{ field: 'taxiways', current: 2, proposed: 2 }],
    });
  });

  it('is updated, never removed, when OpenStreetMap no longer maps any', () => {
    const changes = propose(
      osm(),
      current({ groundDetail: detail(A) }),
      detail(),
    );

    expect(change(changes, 'groundDetail:all')).toMatchObject({
      status: ProposedStatus.Updated,
      fields: [{ field: 'taxiways', current: 1, proposed: 0 }],
    });
  });
});
