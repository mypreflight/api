import {
  AirportDataChangeKind,
  DataFieldChange,
  DataRecordChange,
  DataRecordOutcome,
} from '../../../src/modules/airports/model/airport-data-change.model';
import {
  addedRecord,
  correctedElement,
  removedRecord,
  replacedGroundDetail,
} from '../../../src/modules/airports/model/calculation/data-change.calculation';
import { GroundSection } from '../../../src/modules/airports/model/ground-detail.model';
import { OsmPullFailureReason } from '../../../src/modules/airports/model/osm-pull.model';
import { ProposedResource } from '../../../src/modules/airports/model/osm-upgrade.model';
import { Prisma } from '../../client/client';
import { AIRPORT_IDS } from './airports.seed';
import { USER_IDS } from './users.seed';

function updated(
  resource: ProposedResource,
  label: string | null,
  fields: DataFieldChange[],
): DataRecordChange {
  return {
    resource,
    section: null,
    label,
    outcome: DataRecordOutcome.Updated,
    fields,
  };
}

function change(
  id: string,
  airportId: string,
  kind: AirportDataChangeKind,
  changedAt: string,
  changedById: string | null,
  records: DataRecordChange[],
  readerVersion: string | null = null,
): Prisma.AirportDataChangeCreateManyInput {
  return {
    id,
    airportId,
    kind,
    changedAt: new Date(changedAt),
    changedById,
    readerVersion,
    records: records as unknown as Prisma.InputJsonValue,
  };
}

function failedImport(
  id: string,
  airportId: string,
  changedAt: string,
): Prisma.AirportDataChangeCreateManyInput {
  return {
    ...change(
      id,
      airportId,
      AirportDataChangeKind.OsmImport,
      changedAt,
      null,
      [],
    ),
    failure: OsmPullFailureReason.Unavailable,
  };
}

/**
 * Warsaw holds every kind of change but the start from SkyLink, which Shannon
 * and Knock have, with the failed imports their records tell of. The date each
 * ends on is their `lastDataUpdate` in the airports seed: a second write there
 * would move the row, and the airport list has no order of its own.
 */
export async function loadAirportDataChanges(
  tx: Prisma.TransactionClient,
): Promise<void> {
  const { warsaw, shannon, knock } = AIRPORT_IDS;
  const { alice } = USER_IDS;

  const changes = [
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e01',
      warsaw,
      AirportDataChangeKind.Created,
      '2026-01-02T09:10:00.000Z',
      alice,
      [addedRecord(ProposedResource.Airport, null)],
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e02',
      warsaw,
      AirportDataChangeKind.OsmImport,
      '2026-01-02T09:14:00.000Z',
      null,
      [
        addedRecord(ProposedResource.Terminal, 'T1'),
        addedRecord(ProposedResource.ParkingPosition, '10'),
        addedRecord(ProposedResource.ParkingPosition, '101'),
        addedRecord(ProposedResource.Gate, '10'),
        {
          ...addedRecord(ProposedResource.Gate, '11'),
          outcome: DataRecordOutcome.Failed,
        },
        addedRecord(ProposedResource.Runway, '11'),
        addedRecord(ProposedResource.Runway, '15'),
        addedRecord(ProposedResource.Runway, '29'),
        addedRecord(ProposedResource.Runway, '33'),
      ],
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e03',
      warsaw,
      AirportDataChangeKind.OsmReview,
      '2026-12-10T15:20:00.000Z',
      alice,
      [
        updated(ProposedResource.Runway, '11', [
          { field: 'length', before: 2780, after: 2800 },
          { field: 'coordinates', before: null, after: null },
        ]),
        addedRecord(ProposedResource.Gate, '11'),
        removedRecord(ProposedResource.ParkingPosition, '100'),
        updated(ProposedResource.Airport, null, [
          { field: 'dataQuality', before: 'low', after: 'flagship' },
        ]),
      ],
      '2.0.0',
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e04',
      warsaw,
      AirportDataChangeKind.CrewProposal,
      '2026-12-14T08:05:00.000Z',
      alice,
      [
        updated(ProposedResource.Terminal, 'T1', [
          { field: 'averageTaxiTime', before: 12, after: 9 },
        ]),
      ],
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e05',
      warsaw,
      AirportDataChangeKind.GsxProposal,
      '2026-12-18T17:40:00.000Z',
      alice,
      [
        updated(ProposedResource.ParkingPosition, '101', [
          { field: 'maxWingspan', before: null, after: 65 },
        ]),
      ],
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e06',
      warsaw,
      AirportDataChangeKind.OsmReview,
      '2026-12-20T10:00:00.000Z',
      alice,
      [],
      '2.1.0',
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e07',
      warsaw,
      AirportDataChangeKind.GroundDetailImport,
      '2026-12-23T12:32:00.000Z',
      alice,
      [replacedGroundDetail()],
      '2.1.0',
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e08',
      warsaw,
      AirportDataChangeKind.Edited,
      '2026-12-23T12:50:00.000Z',
      alice,
      [correctedElement(GroundSection.Windsocks, null)],
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e09',
      shannon,
      AirportDataChangeKind.CreatedFromSkylink,
      '2026-01-03T18:41:00.000Z',
      null,
      [addedRecord(ProposedResource.Airport, null)],
    ),
    failedImport(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e10',
      shannon,
      '2026-01-03T18:43:00.000Z',
    ),
    change(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e11',
      knock,
      AirportDataChangeKind.CreatedFromSkylink,
      '2026-01-03T18:41:00.000Z',
      null,
      [addedRecord(ProposedResource.Airport, null)],
    ),
    failedImport(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e12',
      knock,
      '2026-01-03T18:43:00.000Z',
    ),
    failedImport(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e13',
      knock,
      '2026-01-03T18:48:00.000Z',
    ),
    failedImport(
      '0f0a1c52-6b0e-4a35-9a0e-5a1f7c2d9e14',
      knock,
      '2026-01-03T18:53:00.000Z',
    ),
  ];

  await tx.airportDataChange.createMany({ data: changes });
}
