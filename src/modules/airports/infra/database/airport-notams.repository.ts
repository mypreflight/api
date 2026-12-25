import { Injectable } from '@nestjs/common';
import { Prisma } from 'prisma/client/client';
import { PrismaService } from '../../../../core/provider/prisma/prisma.service';
import { HOUR_MS } from '../../../../core/utils/date';
import {
  AirportNotamData,
  AirportNotamToStore,
  StoredNotam,
} from '../../model/airport-notam.model';
import {
  ESTIMATED_END_GRACE_DAYS,
  NotamClassification,
  NotamKey,
  NotamSource,
} from '../../model/notam-feed.model';

const selectNotam = {
  notamId: true,
  dateCreated: true,
  dateEffective: true,
  dateExpire: true,
  dateModified: true,
  dateImported: true,
  html: true,
  text: true,
  raw: true,
  nrc: true,
  qcode: true,
  qcodeCategory: true,
  qcodeSubject: true,
  qcodeStatus: true,
  source: true,
  classification: true,
  schedule: true,
  isEndEstimated: true,
} as const satisfies Prisma.AirportNotamSelect;

const LOAD_OPTIONS = { timeout: 30_000 };

export type AirportNotamView = StoredNotam & { dateImported: Date };

export type AirportNotamsToStore = {
  airportId: string;
  notams: AirportNotamData[];
};

@Injectable()
export class AirportNotamsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findActiveByAirportId(airportId: string): Promise<AirportNotamView[]> {
    const now = new Date();
    const rows = await this.prisma.airportNotam.findMany({
      where: {
        airportId,
        OR: [
          { dateExpire: null },
          { dateExpire: { gte: now } },
          {
            isEndEstimated: true,
            dateExpire: {
              gte: new Date(
                now.getTime() - ESTIMATED_END_GRACE_DAYS * 24 * HOUR_MS,
              ),
            },
          },
        ],
      },
      orderBy: { dateEffective: 'desc' },
      select: selectNotam,
    });

    return rows.map((row) => ({
      ...row,
      source: row.source as NotamSource,
      classification: row.classification as NotamClassification | null,
    }));
  }

  async findNotamsLoadedAt(airportId: string): Promise<Date | null> {
    const airport = await this.prisma.airport.findUnique({
      where: { id: airportId },
      select: { notamsLoadedAt: true },
    });

    return airport?.notamsLoadedAt ?? null;
  }

  async filterLoadedFromFaa(airportIds: string[]): Promise<Set<string>> {
    const airports = await this.prisma.airport.findMany({
      where: { id: { in: airportIds }, notamsLoadedAt: { not: null } },
      select: { id: true },
    });

    return new Set(airports.map(({ id }) => id));
  }

  /**
   * Stores what a plan brought, for airports the FAA isn't followed at. They
   * count as not loaded from it, so the feed loads them again when it can.
   */
  async replaceForAirports(entries: AirportNotamsToStore[]): Promise<void> {
    if (entries.length === 0) {
      return;
    }

    const airportIds = entries.map((entry) => entry.airportId);
    const rows: Prisma.AirportNotamCreateManyInput[] = entries.flatMap(
      (entry) =>
        entry.notams.map((notam) => ({ airportId: entry.airportId, ...notam })),
    );

    await this.prisma.$transaction([
      this.prisma.airportNotam.deleteMany({
        where: { airportId: { in: airportIds } },
      }),
      this.prisma.airport.updateMany({
        where: { id: { in: airportIds }, notamsLoadedAt: { not: null } },
        data: { notamsLoadedAt: null },
      }),
      this.prisma.airportNotam.createMany({ data: rows }),
    ]);
  }

  /** Everything the FAA holds for one airport, so whatever else is stored goes. */
  async replaceAirport(
    airportId: string,
    notams: AirportNotamToStore[],
    loadedAt: Date,
  ): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.airportNotam.deleteMany({ where: { airportId } }),
      this.prisma.airportNotam.createMany({
        data: notams,
        skipDuplicates: true,
      }),
      this.prisma.airport.update({
        where: { id: airportId },
        data: { notamsLoadedAt: loadedAt },
      }),
    ]);
  }

  /**
   * Everything the FAA holds of one class. The international one is loaded
   * first and is what SimBrief brings, so it takes SimBrief's place.
   */
  async replaceClassification(
    classification: NotamClassification,
    airportIds: string[],
    notams: AirportNotamToStore[],
    loadedAt: Date,
  ): Promise<void> {
    const isFirst = classification === NotamClassification.International;

    await this.prisma.$transaction(async (tx) => {
      await tx.airportNotam.deleteMany({
        where: {
          airportId: { in: airportIds },
          OR: [
            { classification },
            ...(isFirst ? [{ source: NotamSource.SimBrief }] : []),
          ],
        },
      });
      await this.write(tx, notams);

      if (isFirst) {
        await tx.airport.updateMany({
          where: { id: { in: airportIds } },
          data: { notamsLoadedAt: loadedAt },
        });
      }
    }, LOAD_OPTIONS);
  }

  /**
   * Drops what the FAA brought for airports no longer followed. Without the
   * changes it would go out of date, and an airport that counts as loaded
   * wouldn't be read again when the next flight uses it.
   */
  async forgetUnfollowed(followedAirportIds: string[]): Promise<number> {
    const airports = await this.prisma.airport.findMany({
      where: { notamsLoadedAt: { not: null } },
      select: { id: true },
    });
    const followed = new Set(followedAirportIds);
    const airportIds = airports
      .map(({ id }) => id)
      .filter((id) => !followed.has(id));

    if (airportIds.length === 0) {
      return 0;
    }

    await this.prisma.$transaction([
      this.prisma.airportNotam.deleteMany({
        where: { airportId: { in: airportIds }, source: NotamSource.Faa },
      }),
      this.prisma.airport.updateMany({
        where: { id: { in: airportIds } },
        data: { notamsLoadedAt: null, notamsAttemptedAt: null },
      }),
    ]);

    return airportIds.length;
  }

  async applyChanges(
    notams: AirportNotamToStore[],
    ended: NotamKey[],
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await this.remove(tx, ended);
      await this.write(tx, notams);
    }, LOAD_OPTIONS);
  }

  /** A NOTAM already stored under the same number is the older copy. */
  private async write(
    tx: Prisma.TransactionClient,
    notams: AirportNotamToStore[],
  ): Promise<void> {
    await this.remove(tx, notams);
    /** One number twice would refuse the whole read, and every one after it. */
    await tx.airportNotam.createMany({ data: notams, skipDuplicates: true });
  }

  private async remove(
    tx: Prisma.TransactionClient,
    keys: NotamKey[],
  ): Promise<void> {
    const byAirport = new Map<string, string[]>();

    for (const { airportId, notamId } of keys) {
      byAirport.set(airportId, [...(byAirport.get(airportId) ?? []), notamId]);
    }

    if (byAirport.size === 0) {
      return;
    }

    await tx.airportNotam.deleteMany({
      where: {
        OR: [...byAirport].map(([airportId, notamIds]) => ({
          airportId,
          notamId: { in: notamIds },
        })),
      },
    });
  }
}
