import { Injectable } from '@nestjs/common';
import { Prisma } from 'prisma/client/client';
import { PrismaService } from '../../../../core/provider/prisma/prisma.service';
import {
  AirportDataChange,
  AirportDataChangeKind,
  DATA_CHANGES_LISTED,
  DataChangeOrigin,
  DataRecordChange,
} from '../../model/airport-data-change.model';
import { wroteData } from '../../model/calculation/data-change.calculation';
import { OsmPullFailureReason } from '../../model/osm-pull.model';

const selectDataChange = {
  id: true,
  kind: true,
  changedAt: true,
  changedBy: { select: { id: true, name: true } },
  readerVersion: true,
  failure: true,
  records: true,
} as const satisfies Prisma.AirportDataChangeSelect;

/** The only writer of the airport's history and of its `lastDataUpdate`. */
@Injectable()
export class AirportDataChangesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** An edit that changed nothing leaves no trace. */
  async recordEdit(
    airportId: string,
    origin: DataChangeOrigin,
    records: DataRecordChange[],
  ): Promise<void> {
    if (records.length > 0) {
      await this.record(airportId, origin, null, null, records);
    }
  }

  /** An import is kept even when it found nothing new. */
  async recordImport(
    airportId: string,
    origin: DataChangeOrigin,
    readerVersion: string | null,
    records: DataRecordChange[],
  ): Promise<void> {
    await this.record(airportId, origin, readerVersion, null, records);
  }

  async recordFailedImport(
    airportId: string,
    origin: DataChangeOrigin,
    failure: OsmPullFailureReason,
  ): Promise<void> {
    await this.record(airportId, origin, null, failure, []);
  }

  async findLatest(airportId: string): Promise<AirportDataChange[]> {
    const rows = await this.prisma.airportDataChange.findMany({
      where: { airportId },
      select: selectDataChange,
      orderBy: [{ changedAt: 'desc' }, { id: 'asc' }],
      take: DATA_CHANGES_LISTED,
    });

    return rows.map((row) => ({
      ...row,
      kind: row.kind as AirportDataChangeKind,
      failure: row.failure as OsmPullFailureReason | null,
      records: row.records as unknown as DataRecordChange[],
    }));
  }

  private async record(
    airportId: string,
    { kind, changedById }: DataChangeOrigin,
    readerVersion: string | null,
    failure: OsmPullFailureReason | null,
    records: DataRecordChange[],
  ): Promise<void> {
    const changedAt = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.airportDataChange.create({
        data: {
          airportId,
          kind,
          changedAt,
          changedById,
          readerVersion,
          failure,
          records: records as unknown as Prisma.InputJsonValue,
        },
      });

      if (wroteData(records)) {
        await tx.airport.update({
          where: { id: airportId },
          data: { lastDataUpdate: changedAt },
        });
      }
    });
  }
}
