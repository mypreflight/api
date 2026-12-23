import { DataRecordOutcome } from '../airport-data-change.model';
import { GroundSection } from '../ground-detail.model';
import {
  ProposedChange,
  ProposedResource,
  ProposedStatus,
  PushOutcome,
} from '../osm-upgrade.model';
import {
  addedRecord,
  correctedElement,
  pushedRecords,
  updatedAirport,
  updatedRecords,
  wroteData,
} from './data-change.calculation';

class Position {
  constructor(
    public readonly longitude: number,
    public readonly latitude: number,
  ) {}
}

function proposal(
  resource: ProposedResource,
  label: string,
  fields: ProposedChange['fields'] = [],
): ProposedChange {
  return {
    key: `${resource}:${label}`,
    resource,
    label,
    status: ProposedStatus.Updated,
    fields,
    requires: [],
  };
}

describe('updatedRecords', () => {
  const runway = {
    designator: '09',
    length: 2037,
    width: null,
    coordinates: { latitude: 53, longitude: 8 },
  };

  it('lists only the fields that differ, with their values', () => {
    const records = updatedRecords(ProposedResource.Runway, '09', runway, {
      designator: '09',
      length: 2100,
      width: 45,
      surfaceType: undefined,
    });

    expect(records).toEqual([
      {
        resource: ProposedResource.Runway,
        section: null,
        label: '09',
        outcome: DataRecordOutcome.Updated,
        fields: [
          { field: 'length', before: 2037, after: 2100 },
          { field: 'width', before: null, after: 45 },
        ],
      },
    ]);
  });

  it('is empty when a form sends back what it read', () => {
    expect(
      updatedRecords(ProposedResource.Runway, '09', runway, {
        length: 2037,
        width: undefined,
        coordinates: new Position(8, 53),
      }),
    ).toEqual([]);
  });

  it('names a moved position and another terminal without their values', () => {
    const [record] = updatedRecords(
      ProposedResource.Gate,
      'A1',
      { terminalId: 'one', coordinates: { latitude: 53, longitude: 8 } },
      { terminalId: 'two', coordinates: new Position(8.1, 53) },
    );

    expect(record.fields).toEqual([
      { field: 'terminalId', before: null, after: null },
      { field: 'coordinates', before: null, after: null },
    ]);
  });

  it('writes a list out', () => {
    const [record] = updatedRecords(
      ProposedResource.Terminal,
      'T1',
      { operatorCodes: [] },
      { operatorCodes: ['LH', 'LO'] },
    );

    expect(record.fields).toEqual([
      { field: 'operatorCodes', before: null, after: 'LH, LO' },
    ]);
  });
});

describe('updatedAirport', () => {
  it('names the city rather than its id', () => {
    const [record] = updatedAirport(
      { city: { name: 'Bremen' } },
      { city: { name: 'Hamburg' } },
    );

    expect(record).toMatchObject({
      label: null,
      fields: [{ field: 'city', before: 'Bremen', after: 'Hamburg' }],
    });
  });
});

describe('pushedRecords', () => {
  const length = { field: 'length', current: 2037, proposed: 2100 };

  it('keeps what was written and what failed, never what was skipped', () => {
    const records = pushedRecords(
      [
        proposal(ProposedResource.Runway, '09', [length]),
        proposal(ProposedResource.Runway, '27', [length]),
        proposal(ProposedResource.Gate, '6'),
        proposal(ProposedResource.GroundDetail, 'all'),
      ],
      [
        { key: 'runway:09', outcome: PushOutcome.Updated, reason: null },
        { key: 'runway:27', outcome: PushOutcome.Skipped, reason: 'Agrees' },
        { key: 'gate:6', outcome: PushOutcome.Failed, reason: 'No terminal' },
        { key: 'groundDetail:all', outcome: PushOutcome.Added, reason: null },
      ],
    );

    expect(records).toEqual([
      {
        resource: ProposedResource.Runway,
        section: null,
        label: '09',
        outcome: DataRecordOutcome.Updated,
        fields: [{ field: 'length', before: 2037, after: 2100 }],
      },
      {
        resource: ProposedResource.Gate,
        section: null,
        label: '6',
        outcome: DataRecordOutcome.Failed,
        fields: [],
      },
      addedRecord(ProposedResource.GroundDetail, null),
    ]);
  });
});

describe('wroteData', () => {
  const failed = {
    ...addedRecord(ProposedResource.Gate, '6'),
    outcome: DataRecordOutcome.Failed,
  };

  it('is false for an import that found nothing or only failed', () => {
    expect(wroteData([])).toBe(false);
    expect(wroteData([failed])).toBe(false);
  });

  it('is true once anything landed', () => {
    const corrected = correctedElement(GroundSection.Windsocks, null);

    expect(wroteData([failed, corrected])).toBe(true);
  });
});
