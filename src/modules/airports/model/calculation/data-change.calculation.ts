import { isDeepStrictEqual } from 'util';
import {
  DataFieldChange,
  DataFieldValue,
  DataRecordChange,
  DataRecordOutcome,
} from '../airport-data-change.model';
import { GroundSection } from '../ground-detail.model';
import {
  ProposedChange,
  ProposedResource,
  PushedChange,
  PushOutcome,
} from '../osm-upgrade.model';

/** Ids of other records, which say nothing to a reader. */
const LINK_FIELDS = ['terminalId', 'parkingPositionId'];

const OUTCOMES: Record<PushOutcome, DataRecordOutcome | null> = {
  [PushOutcome.Added]: DataRecordOutcome.Added,
  [PushOutcome.Updated]: DataRecordOutcome.Updated,
  [PushOutcome.Removed]: DataRecordOutcome.Removed,
  [PushOutcome.Failed]: DataRecordOutcome.Failed,
  [PushOutcome.Skipped]: null,
};

/** Strips the request's class instances, which never equal a stored row. */
function plain(value: unknown): unknown {
  return value === null || value === undefined
    ? null
    : JSON.parse(JSON.stringify(value));
}

function printable(field: string, value: unknown): DataFieldValue {
  if (LINK_FIELDS.includes(field)) {
    return null;
  }

  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }

  const isList =
    Array.isArray(value) && value.every((entry) => typeof entry === 'string');

  return isList && value.length > 0 ? value.join(', ') : null;
}

function fieldChange(
  field: string,
  before: unknown,
  after: unknown,
): DataFieldChange {
  return {
    field,
    before: printable(field, before),
    after: printable(field, after),
  };
}

function whole(
  resource: ProposedResource,
  label: string | null,
  outcome: DataRecordOutcome,
): DataRecordChange {
  return { resource, section: null, label, outcome, fields: [] };
}

export function addedRecord(
  resource: ProposedResource,
  label: string | null,
): DataRecordChange {
  return whole(resource, label, DataRecordOutcome.Added);
}

export function removedRecord(
  resource: ProposedResource,
  label: string | null,
): DataRecordChange {
  return whole(resource, label, DataRecordOutcome.Removed);
}

/** The fields `after` names that differ from `before`; no record when none do. */
export function updatedRecords(
  resource: ProposedResource,
  label: string | null,
  before: object,
  after: object,
): DataRecordChange[] {
  const held = new Map<string, unknown>(Object.entries(before));
  const fields = Object.entries(after)
    .filter(
      ([field, value]) =>
        value !== undefined &&
        !isDeepStrictEqual(plain(held.get(field)), plain(value)),
    )
    .map(([field, value]) => fieldChange(field, held.get(field), value));

  return fields.length === 0
    ? []
    : [
        {
          ...whole(resource, label, DataRecordOutcome.Updated),
          fields,
        },
      ];
}

interface AirportFacts {
  city: { name: string };
}

/** Compares the airport's stored rows, naming its city rather than its id. */
export function updatedAirport(
  before: AirportFacts,
  after: AirportFacts,
): DataRecordChange[] {
  return updatedRecords(
    ProposedResource.Airport,
    null,
    { ...before, city: before.city.name },
    { ...after, city: after.city.name },
  );
}

/** The ground detail is one document, replaced whole by every import. */
export function replacedGroundDetail(): DataRecordChange {
  return whole(ProposedResource.GroundDetail, null, DataRecordOutcome.Updated);
}

export function correctedElement(
  section: GroundSection,
  name: string | null,
): DataRecordChange {
  return {
    ...whole(ProposedResource.GroundDetail, name, DataRecordOutcome.Updated),
    section,
  };
}

/** What a push wrote, or tried to. A record it skipped was not touched. */
export function pushedRecords(
  proposed: ProposedChange[],
  pushed: PushedChange[],
): DataRecordChange[] {
  const byKey = new Map(proposed.map((change) => [change.key, change]));

  return pushed.flatMap(({ key, outcome }) => {
    const change = byKey.get(key);
    const result = OUTCOMES[outcome];

    if (change === undefined || result === null) {
      return [];
    }

    const { resource } = change;
    const label =
      resource === ProposedResource.Airport ||
      resource === ProposedResource.GroundDetail
        ? null
        : change.label;
    const fields =
      result === DataRecordOutcome.Updated
        ? change.fields.map(({ field, current, proposed: value }) =>
            fieldChange(field, current, value),
          )
        : [];

    return [{ ...whole(resource, label, result), fields }];
  });
}

/** A failed record alone leaves the airport's data as it was. */
export function wroteData(records: DataRecordChange[]): boolean {
  return records.some(({ outcome }) => outcome !== DataRecordOutcome.Failed);
}
